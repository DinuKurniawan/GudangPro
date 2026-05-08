-- GudangPro initial schema
-- Run this file with Supabase CLI or paste it into Supabase SQL Editor.

create extension if not exists pgcrypto;

-- =====================================================
-- Functions
-- =====================================================

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.calculate_product_status(p_stok integer, p_stok_minimum integer)
returns text
language sql
immutable
as $$
  select case
    when coalesce(p_stok, 0) = 0 then 'habis'
    when coalesce(p_stok, 0) <= coalesce(p_stok_minimum, 0) then 'stok_menipis'
    else 'tersedia'
  end;
$$;

create or replace function public.set_product_status()
returns trigger
language plpgsql
as $$
begin
  new.status = public.calculate_product_status(new.stok, new.stok_minimum);
  return new;
end;
$$;

create or replace function public.generate_product_code()
returns text
language plpgsql
as $$
declare
  next_number integer;
begin
  select coalesce(
    max(nullif(substring(kode_barang from '^BRG-([0-9]+)$'), '')::integer),
    0
  ) + 1
  into next_number
  from public.products;

  return 'BRG-' || lpad(next_number::text, 3, '0');
exception
  when undefined_table then
    return 'BRG-001';
end;
$$;

create or replace function public.generate_stock_in_number()
returns text
language plpgsql
as $$
declare
  today_text text := to_char(current_date, 'YYYYMMDD');
  next_number integer;
begin
  select coalesce(
    max(nullif(substring(nomor_transaksi from ('^BM-' || today_text || '-([0-9]+)$')), '')::integer),
    0
  ) + 1
  into next_number
  from public.stock_in
  where nomor_transaksi like 'BM-' || today_text || '-%';

  return 'BM-' || today_text || '-' || lpad(next_number::text, 3, '0');
exception
  when undefined_table then
    return 'BM-' || today_text || '-001';
end;
$$;

create or replace function public.generate_stock_out_number()
returns text
language plpgsql
as $$
declare
  today_text text := to_char(current_date, 'YYYYMMDD');
  next_number integer;
begin
  select coalesce(
    max(nullif(substring(nomor_transaksi from ('^BK-' || today_text || '-([0-9]+)$')), '')::integer),
    0
  ) + 1
  into next_number
  from public.stock_out
  where nomor_transaksi like 'BK-' || today_text || '-%';

  return 'BK-' || today_text || '-' || lpad(next_number::text, 3, '0');
exception
  when undefined_table then
    return 'BK-' || today_text || '-001';
end;
$$;

-- =====================================================
-- Tables
-- =====================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama_lengkap text not null,
  email text unique not null,
  role text not null default 'staff_gudang',
  avatar_url text,
  status text not null default 'active',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  constraint profiles_role_check check (role in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer')),
  constraint profiles_status_check check (status in ('active', 'inactive'))
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  nama_kategori text not null,
  deskripsi text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  nama_supplier text not null,
  nama_kontak text,
  email text,
  telepon text,
  alamat text,
  catatan text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  nama_customer text not null,
  email text,
  telepon text,
  alamat text,
  catatan text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  kode_barang text unique not null default public.generate_product_code(),
  nama_barang text not null,
  kategori_id uuid references public.categories(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  satuan text,
  stok integer not null default 0,
  stok_minimum integer not null default 0,
  harga_beli numeric not null default 0,
  harga_jual numeric not null default 0,
  lokasi_rak text,
  deskripsi text,
  gambar_url text,
  status text not null default 'tersedia',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  constraint products_status_check check (status in ('tersedia', 'stok_menipis', 'habis')),
  constraint products_stok_nonnegative check (stok >= 0),
  constraint products_stok_minimum_nonnegative check (stok_minimum >= 0),
  constraint products_harga_beli_nonnegative check (harga_beli >= 0),
  constraint products_harga_jual_nonnegative check (harga_jual >= 0)
);

create table if not exists public.stock_in (
  id uuid primary key default gen_random_uuid(),
  nomor_transaksi text unique not null default public.generate_stock_in_number(),
  barang_id uuid references public.products(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  jumlah integer not null,
  harga_beli numeric not null default 0,
  total_harga numeric not null default 0,
  tanggal_masuk date not null,
  catatan text,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default now(),
  constraint stock_in_jumlah_positive check (jumlah > 0),
  constraint stock_in_harga_beli_nonnegative check (harga_beli >= 0),
  constraint stock_in_total_harga_nonnegative check (total_harga >= 0)
);

create table if not exists public.stock_out (
  id uuid primary key default gen_random_uuid(),
  nomor_transaksi text unique not null default public.generate_stock_out_number(),
  barang_id uuid references public.products(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  jumlah integer not null,
  tanggal_keluar date not null,
  keperluan text,
  catatan text,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default now(),
  constraint stock_out_jumlah_positive check (jumlah > 0)
);

create table if not exists public.stock_opname (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid references public.products(id) on delete cascade,
  stok_sistem integer not null,
  stok_fisik integer not null,
  selisih integer not null,
  catatan text,
  tanggal_opname date not null,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default now(),
  constraint stock_opname_stok_sistem_nonnegative check (stok_sistem >= 0),
  constraint stock_opname_stok_fisik_nonnegative check (stok_fisik >= 0)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  aktivitas text not null,
  tabel text,
  data_id uuid,
  created_at timestamp with time zone default now()
);

create table if not exists public.app_settings (
  id uuid primary key default gen_random_uuid(),
  nama_aplikasi text default 'GudangPro',
  nama_perusahaan text,
  logo_url text,
  alamat text,
  email text,
  telepon text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Align existing databases that were created from older draft migrations.
alter table public.products alter column kode_barang set default public.generate_product_code();
alter table public.stock_in alter column nomor_transaksi set default public.generate_stock_in_number();
alter table public.stock_out alter column nomor_transaksi set default public.generate_stock_out_number();

alter table public.stock_in drop constraint if exists stock_in_barang_id_fkey;
alter table public.stock_in
  add constraint stock_in_barang_id_fkey
  foreign key (barang_id) references public.products(id) on delete cascade;

alter table public.stock_out drop constraint if exists stock_out_barang_id_fkey;
alter table public.stock_out
  add constraint stock_out_barang_id_fkey
  foreign key (barang_id) references public.products(id) on delete cascade;

alter table public.stock_opname drop constraint if exists stock_opname_barang_id_fkey;
alter table public.stock_opname
  add constraint stock_opname_barang_id_fkey
  foreign key (barang_id) references public.products(id) on delete cascade;

update public.activity_logs
set aktivitas = coalesce(nullif(aktivitas, ''), 'Aktivitas sistem')
where aktivitas is null or aktivitas = '';

alter table public.activity_logs alter column aktivitas set not null;

-- =====================================================
-- Indexes
-- =====================================================

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_status on public.profiles(status);
create index if not exists idx_categories_nama on public.categories(nama_kategori);
create index if not exists idx_suppliers_nama on public.suppliers(nama_supplier);
create index if not exists idx_customers_nama on public.customers(nama_customer);
create index if not exists idx_products_kode_barang on public.products(kode_barang);
create index if not exists idx_products_kategori_id on public.products(kategori_id);
create index if not exists idx_products_supplier_id on public.products(supplier_id);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_stok_minimum on public.products(stok, stok_minimum);
create index if not exists idx_stock_in_barang_id on public.stock_in(barang_id);
create index if not exists idx_stock_in_supplier_id on public.stock_in(supplier_id);
create index if not exists idx_stock_in_tanggal on public.stock_in(tanggal_masuk desc);
create index if not exists idx_stock_out_barang_id on public.stock_out(barang_id);
create index if not exists idx_stock_out_customer_id on public.stock_out(customer_id);
create index if not exists idx_stock_out_tanggal on public.stock_out(tanggal_keluar desc);
create index if not exists idx_stock_opname_barang_id on public.stock_opname(barang_id);
create index if not exists idx_stock_opname_tanggal on public.stock_opname(tanggal_opname desc);
create index if not exists idx_activity_logs_user_id on public.activity_logs(user_id);
create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

-- =====================================================
-- Additional RLS & Query Optimization Indexes
-- =====================================================

-- Index for RLS policy evaluation (is_active_user check in many policies)
create index if not exists idx_profiles_status_active on public.profiles(status) where status = 'active';

-- Indexes for faster RLS checks on stock transactions
create index if not exists idx_stock_in_user_id on public.stock_in(user_id);
create index if not exists idx_stock_out_user_id on public.stock_out(user_id);
create index if not exists idx_stock_opname_user_id on public.stock_opname(user_id);

-- Composite indexes for pagination queries
create index if not exists idx_stock_in_created_at_desc on public.stock_in(created_at desc);
create index if not exists idx_stock_out_created_at_desc on public.stock_out(created_at desc);
create index if not exists idx_stock_opname_created_at_desc on public.stock_opname(created_at desc);
create index if not exists idx_activity_logs_created_at_user on public.activity_logs(created_at desc, user_id);

-- Indexes for product queries (low stock detection)
create index if not exists idx_products_status_stok on public.products(status, stok) where status in ('stok_menipis', 'habis');

-- Indexes for category, supplier, customer filtering
create index if not exists idx_products_created_at_desc on public.products(created_at desc);
create index if not exists idx_categories_created_at_desc on public.categories(created_at desc);
create index if not exists idx_suppliers_created_at_desc on public.suppliers(created_at desc);
create index if not exists idx_customers_created_at_desc on public.customers(created_at desc);

-- =====================================================
-- Auth profile trigger
-- =====================================================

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
    coalesce(nullif(new.raw_user_meta_data ->> 'nama_lengkap', ''), split_part(new.email, '@', 1), 'User'),
    new.email,
    case
      when new.raw_user_meta_data ->> 'role' in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer')
        then new.raw_user_meta_data ->> 'role'
      else 'staff_gudang'
    end,
    coalesce(nullif(new.raw_user_meta_data ->> 'status', ''), 'active')
  )
  on conflict (id) do update
  set nama_lengkap = excluded.nama_lengkap,
      email = excluded.email,
      role = excluded.role,
      status = case
        when excluded.status in ('active', 'inactive') then excluded.status
        else public.profiles.status
      end,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================
-- RBAC helpers (security definer avoids recursive RLS)
-- =====================================================

create or replace function public.get_user_role(uid uuid default auth.uid())
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = uid
    and status = 'active'
  limit 1;
$$;

create or replace function public.is_active_user(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = uid
      and status = 'active'
  );
$$;

create or replace function public.has_any_role(roles text[], uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_user_role(uid) = any(roles), false);
$$;

create or replace function public.is_super_admin(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role(array['super_admin'], uid);
$$;

create or replace function public.can_manage_master(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role(array['super_admin', 'admin_gudang'], uid);
$$;

create or replace function public.can_transact(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role(array['super_admin', 'admin_gudang', 'staff_gudang'], uid);
$$;

-- =====================================================
-- RPC Functions for Optimized Queries
-- =====================================================

create or replace function public.get_stock_in_total(p_start_date date, p_end_date date)
returns table (total bigint)
language sql
security definer
set search_path = public
as $$
  select coalesce(sum(jumlah)::bigint, 0)
  from public.stock_in
  where tanggal_masuk >= p_start_date
    and tanggal_masuk <= p_end_date;
$$;

create or replace function public.get_stock_out_total(p_start_date date, p_end_date date)
returns table (total bigint)
language sql
security definer
set search_path = public
as $$
  select coalesce(sum(jumlah)::bigint, 0)
  from public.stock_out
  where tanggal_keluar >= p_start_date
    and tanggal_keluar <= p_end_date;
$$;

-- =====================================================
-- Business triggers
-- =====================================================

create or replace function public.prepare_product_insert()
returns trigger
language plpgsql
as $$
begin
  if new.kode_barang is null or length(trim(new.kode_barang)) = 0 then
    new.kode_barang := public.generate_product_code();
  end if;

  return new;
end;
$$;

create or replace function public.prepare_stock_in_insert()
returns trigger
language plpgsql
as $$
begin
  if new.barang_id is null then
    raise exception 'Barang wajib dipilih untuk transaksi barang masuk';
  end if;

  if new.nomor_transaksi is null or length(trim(new.nomor_transaksi)) = 0 then
    new.nomor_transaksi := public.generate_stock_in_number();
  end if;

  if new.tanggal_masuk is null then
    new.tanggal_masuk := current_date;
  end if;

  if new.total_harga is null or new.total_harga = 0 then
    new.total_harga := coalesce(new.jumlah, 0) * coalesce(new.harga_beli, 0);
  end if;

  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  return new;
end;
$$;

create or replace function public.handle_stock_in()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set stok = stok + new.jumlah,
      harga_beli = case when new.harga_beli > 0 then new.harga_beli else harga_beli end,
      updated_at = now()
  where id = new.barang_id;

  begin
    insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
    values (
      new.user_id,
      'Barang masuk ' || new.nomor_transaksi || ' sebanyak ' || new.jumlah,
      'stock_in',
      new.id
    );
  exception
    when others then null;
  end;

  return new;
end;
$$;

create or replace function public.prepare_stock_out_insert()
returns trigger
language plpgsql
as $$
begin
  if new.barang_id is null then
    raise exception 'Barang wajib dipilih untuk transaksi barang keluar';
  end if;

  if new.nomor_transaksi is null or length(trim(new.nomor_transaksi)) = 0 then
    new.nomor_transaksi := public.generate_stock_out_number();
  end if;

  if new.tanggal_keluar is null then
    new.tanggal_keluar := current_date;
  end if;

  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  return new;
end;
$$;

create or replace function public.handle_stock_out()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
begin
  select stok
  into current_stock
  from public.products
  where id = new.barang_id
  for update;

  if current_stock is null then
    raise exception 'Barang tidak ditemukan';
  end if;

  if new.jumlah > current_stock then
    raise exception 'Stok tidak mencukupi. Stok tersedia: %, jumlah keluar: %', current_stock, new.jumlah;
  end if;

  update public.products
  set stok = current_stock - new.jumlah,
      updated_at = now()
  where id = new.barang_id;

  begin
    insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
    values (
      new.user_id,
      'Barang keluar ' || new.nomor_transaksi || ' sebanyak ' || new.jumlah,
      'stock_out',
      new.id
    );
  exception
    when others then null;
  end;

  return new;
end;
$$;

create or replace function public.prepare_stock_opname_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
begin
  if new.barang_id is null then
    raise exception 'Barang wajib dipilih untuk stock opname';
  end if;

  select stok
  into current_stock
  from public.products
  where id = new.barang_id
  for update;

  if current_stock is null then
    raise exception 'Barang tidak ditemukan';
  end if;

  if new.tanggal_opname is null then
    new.tanggal_opname := current_date;
  end if;

  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  new.stok_sistem := current_stock;
  new.selisih := new.stok_fisik - current_stock;

  return new;
end;
$$;

create or replace function public.handle_stock_opname()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set stok = new.stok_fisik,
      updated_at = now()
  where id = new.barang_id;

  begin
    insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
    values (
      new.user_id,
      'Stock opname dengan selisih ' || new.selisih,
      'stock_opname',
      new.id
    );
  exception
    when others then null;
  end;

  return new;
end;
$$;

-- =====================================================
-- Triggers
-- =====================================================

drop trigger if exists update_profiles_updated_at on public.profiles;
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_categories_updated_at on public.categories;
drop trigger if exists set_categories_updated_at on public.categories;
create trigger update_categories_updated_at
  before update on public.categories
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_suppliers_updated_at on public.suppliers;
drop trigger if exists set_suppliers_updated_at on public.suppliers;
create trigger update_suppliers_updated_at
  before update on public.suppliers
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_customers_updated_at on public.customers;
drop trigger if exists set_customers_updated_at on public.customers;
create trigger update_customers_updated_at
  before update on public.customers
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_products_updated_at on public.products;
drop trigger if exists set_products_updated_at on public.products;
create trigger update_products_updated_at
  before update on public.products
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_app_settings_updated_at on public.app_settings;
drop trigger if exists set_app_settings_updated_at on public.app_settings;
create trigger update_app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.update_updated_at_column();

drop trigger if exists prepare_product_insert_before_insert on public.products;
create trigger prepare_product_insert_before_insert
  before insert on public.products
  for each row execute function public.prepare_product_insert();

drop trigger if exists set_products_status_before_write on public.products;
drop trigger if exists set_product_status_before_write on public.products;
create trigger set_product_status_before_write
  before insert or update of stok, stok_minimum on public.products
  for each row execute function public.set_product_status();

drop trigger if exists before_stock_in_insert on public.stock_in;
drop trigger if exists prepare_stock_in_before_insert on public.stock_in;
create trigger prepare_stock_in_before_insert
  before insert on public.stock_in
  for each row execute function public.prepare_stock_in_insert();

drop trigger if exists after_stock_in_insert on public.stock_in;
drop trigger if exists handle_stock_in_after_insert on public.stock_in;
create trigger handle_stock_in_after_insert
  after insert on public.stock_in
  for each row execute function public.handle_stock_in();

drop trigger if exists before_stock_out_insert on public.stock_out;
drop trigger if exists prepare_stock_out_before_insert on public.stock_out;
create trigger prepare_stock_out_before_insert
  before insert on public.stock_out
  for each row execute function public.prepare_stock_out_insert();

drop trigger if exists after_stock_out_insert on public.stock_out;
drop trigger if exists handle_stock_out_after_insert on public.stock_out;
create trigger handle_stock_out_after_insert
  after insert on public.stock_out
  for each row execute function public.handle_stock_out();

drop trigger if exists before_stock_opname_insert on public.stock_opname;
drop trigger if exists prepare_stock_opname_before_insert on public.stock_opname;
create trigger prepare_stock_opname_before_insert
  before insert on public.stock_opname
  for each row execute function public.prepare_stock_opname_insert();

drop trigger if exists after_stock_opname_insert on public.stock_opname;
drop trigger if exists handle_stock_opname_after_insert on public.stock_opname;
create trigger handle_stock_opname_after_insert
  after insert on public.stock_opname
  for each row execute function public.handle_stock_opname();

-- =====================================================
-- Row Level Security
-- =====================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.stock_in enable row level security;
alter table public.stock_out enable row level security;
alter table public.stock_opname enable row level security;
alter table public.activity_logs enable row level security;
alter table public.app_settings enable row level security;

-- profiles
drop policy if exists "profiles_select_own_or_super_admin" on public.profiles;
drop policy if exists "profiles_select_active_users" on public.profiles;
create policy "profiles_select_own_or_super_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_super_admin(auth.uid()));

drop policy if exists "profiles_insert_own_or_super_admin" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own_or_super_admin"
on public.profiles
for insert
to authenticated
with check (id = auth.uid() or public.is_super_admin(auth.uid()));

drop policy if exists "profiles_update_own_or_super_admin" on public.profiles;
create policy "profiles_update_own_or_super_admin"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_super_admin(auth.uid()))
with check (id = auth.uid() or public.is_super_admin(auth.uid()));

drop policy if exists "profiles_delete_super_admin" on public.profiles;
create policy "profiles_delete_super_admin"
on public.profiles
for delete
to authenticated
using (public.is_super_admin(auth.uid()));

-- categories
drop policy if exists "categories_select_authenticated" on public.categories;
create policy "categories_select_authenticated"
on public.categories
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "categories_insert_manager" on public.categories;
create policy "categories_insert_manager"
on public.categories
for insert
to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "categories_update_manager" on public.categories;
create policy "categories_update_manager"
on public.categories
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "categories_delete_manager" on public.categories;
create policy "categories_delete_manager"
on public.categories
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- suppliers
drop policy if exists "suppliers_select_authenticated" on public.suppliers;
create policy "suppliers_select_authenticated"
on public.suppliers
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "suppliers_insert_manager" on public.suppliers;
create policy "suppliers_insert_manager"
on public.suppliers
for insert
to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "suppliers_update_manager" on public.suppliers;
create policy "suppliers_update_manager"
on public.suppliers
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "suppliers_delete_manager" on public.suppliers;
create policy "suppliers_delete_manager"
on public.suppliers
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- customers
drop policy if exists "customers_select_authenticated" on public.customers;
create policy "customers_select_authenticated"
on public.customers
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "customers_insert_manager" on public.customers;
create policy "customers_insert_manager"
on public.customers
for insert
to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "customers_update_manager" on public.customers;
create policy "customers_update_manager"
on public.customers
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "customers_delete_manager" on public.customers;
create policy "customers_delete_manager"
on public.customers
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- products
drop policy if exists "products_select_authenticated" on public.products;
create policy "products_select_authenticated"
on public.products
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "products_insert_manager" on public.products;
create policy "products_insert_manager"
on public.products
for insert
to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "products_update_manager" on public.products;
create policy "products_update_manager"
on public.products
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "products_delete_manager" on public.products;
create policy "products_delete_manager"
on public.products
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- stock_in
drop policy if exists "stock_in_select_authenticated" on public.stock_in;
create policy "stock_in_select_authenticated"
on public.stock_in
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_in_insert_transactor" on public.stock_in;
create policy "stock_in_insert_transactor"
on public.stock_in
for insert
to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_in_update_manager" on public.stock_in;
create policy "stock_in_update_manager"
on public.stock_in
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_in_delete_manager" on public.stock_in;
create policy "stock_in_delete_manager"
on public.stock_in
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- stock_out
drop policy if exists "stock_out_select_authenticated" on public.stock_out;
create policy "stock_out_select_authenticated"
on public.stock_out
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_out_insert_transactor" on public.stock_out;
create policy "stock_out_insert_transactor"
on public.stock_out
for insert
to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_out_update_manager" on public.stock_out;
create policy "stock_out_update_manager"
on public.stock_out
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_out_delete_manager" on public.stock_out;
create policy "stock_out_delete_manager"
on public.stock_out
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- stock_opname
drop policy if exists "stock_opname_select_authenticated" on public.stock_opname;
create policy "stock_opname_select_authenticated"
on public.stock_opname
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_opname_insert_transactor" on public.stock_opname;
create policy "stock_opname_insert_transactor"
on public.stock_opname
for insert
to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_opname_update_manager" on public.stock_opname;
create policy "stock_opname_update_manager"
on public.stock_opname
for update
to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_opname_delete_manager" on public.stock_opname;
create policy "stock_opname_delete_manager"
on public.stock_opname
for delete
to authenticated
using (public.can_manage_master(auth.uid()));

-- activity_logs
drop policy if exists "activity_logs_select_authenticated" on public.activity_logs;
create policy "activity_logs_select_authenticated"
on public.activity_logs
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "activity_logs_insert_authenticated" on public.activity_logs;
create policy "activity_logs_insert_authenticated"
on public.activity_logs
for insert
to authenticated
with check (public.is_active_user(auth.uid()));

drop policy if exists "activity_logs_delete_super_admin" on public.activity_logs;
create policy "activity_logs_delete_super_admin"
on public.activity_logs
for delete
to authenticated
using (public.is_super_admin(auth.uid()));

-- app_settings
drop policy if exists "app_settings_select_authenticated" on public.app_settings;
create policy "app_settings_select_authenticated"
on public.app_settings
for select
to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "app_settings_insert_super_admin" on public.app_settings;
drop policy if exists "app_settings_insert_manager" on public.app_settings;
create policy "app_settings_insert_super_admin"
on public.app_settings
for insert
to authenticated
with check (public.is_super_admin(auth.uid()));

drop policy if exists "app_settings_update_super_admin" on public.app_settings;
drop policy if exists "app_settings_update_manager" on public.app_settings;
create policy "app_settings_update_super_admin"
on public.app_settings
for update
to authenticated
using (public.is_super_admin(auth.uid()))
with check (public.is_super_admin(auth.uid()));

drop policy if exists "app_settings_delete_super_admin" on public.app_settings;
create policy "app_settings_delete_super_admin"
on public.app_settings
for delete
to authenticated
using (public.is_super_admin(auth.uid()));

-- =====================================================
-- Storage bucket for product images
-- =====================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
on storage.objects
for select
to public
using (bucket_id = 'product-images');

drop policy if exists "product_images_authenticated_upload" on storage.objects;
create policy "product_images_authenticated_upload"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));

drop policy if exists "product_images_authenticated_update" on storage.objects;
create policy "product_images_authenticated_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'product-images' and public.can_manage_master(auth.uid()))
with check (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));

drop policy if exists "product_images_authenticated_delete" on storage.objects;
create policy "product_images_authenticated_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));
