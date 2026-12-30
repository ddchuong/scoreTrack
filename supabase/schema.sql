-- ============================================================
-- ScoreTrack — chạy 1 lần trong Supabase SQL Editor
-- Dùng chung project với CardTrack. Bảng riêng, không đụng bảng CardTrack.
-- Record-level LWW: client_ts (ms, từ client) quyết định bản nào mới hơn;
-- updated_at (server) dùng để pull incremental. Xoá mềm qua deleted_at.
-- ============================================================
-- Nếu đã từng chạy bản cũ (bảng anna_scores) thì đổi tên, giữ nguyên dữ liệu
do $$ begin
  if to_regclass('public.anna_scores') is not null and to_regclass('public.scoretrack_records') is null then
    alter table public.anna_scores rename to scoretrack_records;
  end if;
end $$;

create table if not exists public.scoretrack_records (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,                 -- 'meta' | 'y_xxx' (năm học) | 's|<year>|<subject>|<hk>' (điểm)
  kind       text not null,                 -- meta | year | score
  data       jsonb not null default '{}'::jsonb,
  client_ts  bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);
create index if not exists idx_scoretrack_user_updated on public.scoretrack_records(user_id, updated_at);

create or replace function public.scoretrack_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;

drop trigger if exists trg_scoretrack_touch on public.scoretrack_records;
create trigger trg_scoretrack_touch before insert or update on public.scoretrack_records
  for each row execute function public.scoretrack_touch();

alter table public.scoretrack_records enable row level security;

drop policy if exists scoretrack_select on public.scoretrack_records;
drop policy if exists scoretrack_insert on public.scoretrack_records;
drop policy if exists scoretrack_update on public.scoretrack_records;
drop policy if exists scoretrack_delete on public.scoretrack_records;
create policy scoretrack_select on public.scoretrack_records for select using (user_id = auth.uid());
create policy scoretrack_insert on public.scoretrack_records for insert with check (user_id = auth.uid());
create policy scoretrack_update on public.scoretrack_records for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy scoretrack_delete on public.scoretrack_records for delete using (user_id = auth.uid());

grant select, insert, update, delete on public.scoretrack_records to authenticated;
