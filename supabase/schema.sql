-- ============================================================
-- ScoreTrack (Anna) — chạy 1 lần trong Supabase SQL Editor
-- Dùng chung project với CardTrack. Bảng riêng, không đụng bảng CardTrack.
-- Record-level LWW: client_ts (ms, từ client) quyết định bản nào mới hơn;
-- updated_at (server) dùng để pull incremental. Xoá mềm qua deleted_at.
-- ============================================================
create table if not exists public.anna_scores (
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
create index if not exists idx_anna_scores_user_updated on public.anna_scores(user_id, updated_at);

create or replace function public.anna_scores_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;

drop trigger if exists trg_anna_scores_touch on public.anna_scores;
create trigger trg_anna_scores_touch before insert or update on public.anna_scores
  for each row execute function public.anna_scores_touch();

alter table public.anna_scores enable row level security;

drop policy if exists anna_scores_select on public.anna_scores;
drop policy if exists anna_scores_insert on public.anna_scores;
drop policy if exists anna_scores_update on public.anna_scores;
drop policy if exists anna_scores_delete on public.anna_scores;
create policy anna_scores_select on public.anna_scores for select using (user_id = auth.uid());
create policy anna_scores_insert on public.anna_scores for insert with check (user_id = auth.uid());
create policy anna_scores_update on public.anna_scores for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy anna_scores_delete on public.anna_scores for delete using (user_id = auth.uid());

grant select, insert, update, delete on public.anna_scores to authenticated;
