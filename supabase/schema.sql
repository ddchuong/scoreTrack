-- ============================================================
-- ScoreTrack — chạy trong Supabase SQL Editor (project dùng chung với CardTrack)
-- Idempotent — chạy lại an toàn (vd sau khi tạo thêm account).
--
-- Bảo mật: link web public, nhưng dữ liệu chỉ đọc/ghi được khi
--   (1) đã đăng nhập  VÀ  (2) email nằm trong nhóm scoretrack_members.
-- Cả nhóm dùng CHUNG một bộ điểm. Nhóm này TÁCH RIÊNG household của CardTrack
-- (thêm account của Anna vào đây KHÔNG cho xem dữ liệu thẻ của CardTrack).
-- ============================================================

-- 0) Dọn bảng của bản thử trước (chỉ xoá nếu rỗng)
do $$ begin
  if to_regclass('public.anna_scores') is not null then
    if not exists (select 1 from public.anna_scores) then execute 'drop table public.anna_scores'; end if;
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='scoretrack_records' and column_name='user_id')
     and not exists (select 1 from information_schema.columns where table_schema='public' and table_name='scoretrack_records' and column_name='group_id') then
    execute 'drop table public.scoretrack_records';
  end if;
end $$;

-- 1) Thành viên nhóm
create table if not exists public.scoretrack_members (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  group_id uuid not null
);
alter table public.scoretrack_members enable row level security;
drop policy if exists "st member select own" on public.scoretrack_members;
create policy "st member select own" on public.scoretrack_members for select using (user_id = auth.uid());

-- Nhóm của user đang đăng nhập (null nếu không phải thành viên). SECURITY DEFINER tránh đệ quy RLS.
create or replace function public.scoretrack_group()
returns uuid language sql stable security definer set search_path = public as $$
  select group_id from public.scoretrack_members where user_id = auth.uid()
$$;
revoke all on function public.scoretrack_group() from public;
grant execute on function public.scoretrack_group() to authenticated;

-- 2) Dữ liệu điểm (dùng chung cả nhóm)
create table if not exists public.scoretrack_records (
  group_id   uuid not null default public.scoretrack_group(),
  id         text not null,                 -- 'meta' | 'y_xxx' (năm học) | 's|<year>|<subject>|<hk>' (điểm)
  kind       text not null,                 -- meta | year | score
  data       jsonb not null default '{}'::jsonb,
  client_ts  bigint not null default 0,     -- LWW: bản có client_ts lớn hơn thắng
  updated_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (group_id, id)
);
create index if not exists idx_scoretrack_group_updated on public.scoretrack_records(group_id, updated_at);

-- LWW phía server: bản gửi lên cũ hơn bản đang có thì giữ nguyên bản đang có
create or replace function public.scoretrack_touch()
returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.client_ts < old.client_ts then
    return old;
  end if;
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists trg_scoretrack_touch on public.scoretrack_records;
create trigger trg_scoretrack_touch before insert or update on public.scoretrack_records
  for each row execute function public.scoretrack_touch();

alter table public.scoretrack_records enable row level security;
drop policy if exists "st select" on public.scoretrack_records;
drop policy if exists "st insert" on public.scoretrack_records;
drop policy if exists "st update" on public.scoretrack_records;
drop policy if exists "st delete" on public.scoretrack_records;
create policy "st select" on public.scoretrack_records for select using (group_id = public.scoretrack_group());
create policy "st insert" on public.scoretrack_records for insert with check (group_id = public.scoretrack_group());
create policy "st update" on public.scoretrack_records for update using (group_id = public.scoretrack_group()) with check (group_id = public.scoretrack_group());
create policy "st delete" on public.scoretrack_records for delete using (group_id = public.scoretrack_group());
grant select, insert, update, delete on public.scoretrack_records to authenticated;
grant select on public.scoretrack_members to authenticated;

-- 3) Thêm 3 account vào nhóm. Account nào chưa tạo thì bỏ qua (tạo xong chạy lại file này).
do $$
declare gid uuid; e text; uid uuid;
begin
  select group_id into gid from public.scoretrack_members limit 1;
  if gid is null then gid := gen_random_uuid(); end if;
  foreach e in array array['dinhduychuong@gmail.com','hanhtien0301@gmail.com','dinhtueannhien@gmail.com'] loop
    select id into uid from auth.users where lower(email) = lower(e);
    if uid is null then
      raise notice 'Chưa có account %, tạo trong Authentication → Users rồi chạy lại', e;
    else
      insert into public.scoretrack_members(user_id, group_id) values (uid, gid)
        on conflict (user_id) do update set group_id = excluded.group_id;
    end if;
  end loop;
end $$;

-- 4) Kiểm tra — kỳ vọng 3 dòng, cùng group_id
select u.email, m.group_id from public.scoretrack_members m join auth.users u on u.id = m.user_id order by u.email;
