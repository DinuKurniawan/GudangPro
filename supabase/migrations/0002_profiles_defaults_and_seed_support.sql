-- GudangPro default user support and safer profile constraints.
-- Default users are intentionally created via scripts/seed-users.ts using Supabase Admin API,
-- not by inserting directly into auth.users.

update public.profiles
set nama_lengkap = coalesce(nullif(nama_lengkap, ''), split_part(coalesce(email, id::text), '@', 1)),
    email = coalesce(email, 'user-' || id::text || '@gudangpro.local'),
    role = case when role in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer') then role else 'staff_gudang' end,
    status = case when status in ('active', 'inactive') then status else 'active' end,
    updated_at = now();

alter table public.profiles alter column nama_lengkap set not null;
alter table public.profiles alter column email set not null;
alter table public.profiles alter column role set default 'staff_gudang';
alter table public.profiles alter column status set default 'active';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_email_unique') then
    alter table public.profiles add constraint profiles_email_unique unique (email);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'profiles_role_valid') then
    alter table public.profiles add constraint profiles_role_valid check (role in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'profiles_status_valid') then
    alter table public.profiles add constraint profiles_status_valid check (status in ('active', 'inactive'));
  end if;
end $$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nama_lengkap, email, role, status)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nama_lengkap', ''), split_part(new.email, '@', 1)),
    new.email,
    case
      when new.raw_user_meta_data ->> 'role' in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer')
        then new.raw_user_meta_data ->> 'role'
      else 'staff_gudang'
    end,
    'active'
  )
  on conflict (id) do update
  set email = excluded.email,
      nama_lengkap = excluded.nama_lengkap,
      role = excluded.role,
      status = coalesce(public.profiles.status, 'active'),
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
