-- GudangPro - Smart Warehouse Management System
-- Jalankan file ini di Supabase SQL Editor atau melalui Supabase CLI.

create extension if not exists pgcrypto;

-- =====================================================
-- Utility functions
-- =====================================================

create or replace function public.set_updated_at()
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
    when coalesce(p_stok, 0) <= 0 then 'habis'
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

create or replace function public.generate_transaction_number(prefix text)
returns text
language plpgsql
as $$
declare
  today text := to_char(now(), 'YYYYMMDD');
  random_part text := lpad(floor(random() * 10000)::int::text, 4, '0');
begin
  return upper(prefix) || '-' || today || '-' || to_char(clock_timestamp(), 'HH24MISSMS') || '-' || random_part;
end;
$$;

-- =====================================================
-- Tables
-- =====================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama_lengkap text not null,
  email text unique not null,
  role text not null default 'staff_gudang' check (role in ('super_admin', 'admin_gudang', 'staff_gudang', 'viewer')),
  avatar_url text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  nama_kategori text not null,
  deskripsi text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  nama_supplier text not null,
  nama_kontak text,
  email text,
  telepon text,
  alamat text,
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  nama_customer text not null,
  email text,
  telepon text,
  alamat text,
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  kode_barang text unique not null,
  nama_barang text not null,
  kategori_id uuid references public.categories(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  satuan text,
  stok integer not null default 0 check (stok >= 0),
  stok_minimum integer not null default 0 check (stok_minimum >= 0),
  harga_beli numeric(14,2) not null default 0 check (harga_beli >= 0),
  harga_jual numeric(14,2) not null default 0 check (harga_jual >= 0),
  lokasi_rak text,
  deskripsi text,
  gambar_url text,
  status text not null default 'tersedia' check (status in ('tersedia', 'stok_menipis', 'habis')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_in (
  id uuid primary key default gen_random_uuid(),
  nomor_transaksi text unique not null default public.generate_transaction_number('IN'),
  barang_id uuid references public.products(id) on delete restrict,
  supplier_id uuid references public.suppliers(id) on delete set null,
  jumlah integer not null check (jumlah > 0),
  harga_beli numeric(14,2) not null default 0 check (harga_beli >= 0),
  total_harga numeric(14,2) not null default 0 check (total_harga >= 0),
  tanggal_masuk date not null,
  catatan text,
  user_id uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.stock_out (
  id uuid primary key default gen_random_uuid(),
  nomor_transaksi text unique not null default public.generate_transaction_number('OUT'),
  barang_id uuid references public.products(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  jumlah integer not null check (jumlah > 0),
  tanggal_keluar date not null,
  keperluan text,
  catatan text,
  user_id uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.stock_opname (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid references public.products(id) on delete restrict,
  stok_sistem integer not null check (stok_sistem >= 0),
  stok_fisik integer not null check (stok_fisik >= 0),
  selisih integer not null,
  catatan text,
  tanggal_opname date not null,
  user_id uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null default auth.uid(),
  aktivitas text,
  tabel text,
  data_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  id uuid primary key default gen_random_uuid(),
  nama_aplikasi text default 'GudangPro',
  nama_perusahaan text default 'PT GudangPro Indonesia',
  logo_url text,
  alamat text,
  email text,
  telepon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================================================
-- Indexes
-- =====================================================

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_status on public.profiles(status);
create index if not exists idx_products_kode_barang on public.products(kode_barang);
create index if not exists idx_products_kategori on public.products(kategori_id);
create index if not exists idx_products_supplier on public.products(supplier_id);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_stock_in_barang on public.stock_in(barang_id);
create index if not exists idx_stock_in_tanggal on public.stock_in(tanggal_masuk);
create index if not exists idx_stock_out_barang on public.stock_out(barang_id);
create index if not exists idx_stock_out_tanggal on public.stock_out(tanggal_keluar);
create index if not exists idx_stock_opname_barang on public.stock_opname(barang_id);
create index if not exists idx_activity_logs_user on public.activity_logs(user_id);
create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);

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
    coalesce(new.raw_user_meta_data ->> 'nama_lengkap', split_part(new.email, '@', 1)),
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

-- =====================================================
-- RBAC helpers (security definer avoids RLS recursion)
-- =====================================================

create or replace function public.get_user_role(uid uuid default auth.uid())
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = uid and status = 'active';
$$;

create or replace function public.is_active_user(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where id = uid and status = 'active');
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
-- Business triggers: stock in/out/opname + audit logs
-- =====================================================

create or replace function public.before_stock_in_insert()
returns trigger
language plpgsql
as $$
begin
  if new.nomor_transaksi is null or length(trim(new.nomor_transaksi)) = 0 then
    new.nomor_transaksi := public.generate_transaction_number('IN');
  end if;

  new.total_harga := coalesce(new.total_harga, 0);
  if new.total_harga = 0 then
    new.total_harga := coalesce(new.jumlah, 0) * coalesce(new.harga_beli, 0);
  end if;

  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  return new;
end;
$$;

create or replace function public.after_stock_in_insert()
returns trigger
language plpgsql
as $$
begin
  update public.products
  set stok = stok + new.jumlah,
      harga_beli = case when new.harga_beli > 0 then new.harga_beli else harga_beli end,
      updated_at = now()
  where id = new.barang_id;

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (new.user_id, 'Menambahkan barang masuk ' || new.nomor_transaksi, 'stock_in', new.id);

  return new;
end;
$$;

create or replace function public.before_stock_out_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
begin
  if new.nomor_transaksi is null or length(trim(new.nomor_transaksi)) = 0 then
    new.nomor_transaksi := public.generate_transaction_number('OUT');
  end if;

  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  select stok into current_stock
  from public.products
  where id = new.barang_id
  for update;

  if current_stock is null then
    raise exception 'Barang tidak ditemukan';
  end if;

  if new.jumlah > current_stock then
    raise exception 'Stok tidak mencukupi. Stok tersedia: %, jumlah keluar: %', current_stock, new.jumlah;
  end if;

  return new;
end;
$$;

create or replace function public.after_stock_out_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set stok = stok - new.jumlah,
      updated_at = now()
  where id = new.barang_id;

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (new.user_id, 'Menambahkan barang keluar ' || new.nomor_transaksi, 'stock_out', new.id);

  return new;
end;
$$;

create or replace function public.before_stock_opname_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;

  select stok into current_stock
  from public.products
  where id = new.barang_id
  for update;

  if current_stock is null then
    raise exception 'Barang tidak ditemukan';
  end if;

  new.stok_sistem := current_stock;
  new.selisih := new.stok_fisik - current_stock;

  return new;
end;
$$;

create or replace function public.after_stock_opname_insert()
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

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (new.user_id, 'Melakukan stock opname. Selisih: ' || new.selisih, 'stock_opname', new.id);

  return new;
end;
$$;

-- Generic audit for master data changes
create or replace function public.audit_master_changes()
returns trigger
language plpgsql
as $$
declare
  action_text text;
  record_id uuid;
begin
  action_text := case tg_op
    when 'INSERT' then 'Menambahkan data ' || tg_table_name
    when 'UPDATE' then 'Memperbarui data ' || tg_table_name
    when 'DELETE' then 'Menghapus data ' || tg_table_name
  end;

  record_id := case when tg_op = 'DELETE' then old.id else new.id end;

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (auth.uid(), action_text, tg_table_name, record_id);

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

-- =====================================================
-- Triggers
-- =====================================================

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at before update on public.categories for each row execute function public.set_updated_at();

drop trigger if exists set_suppliers_updated_at on public.suppliers;
create trigger set_suppliers_updated_at before update on public.suppliers for each row execute function public.set_updated_at();

drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at before update on public.customers for each row execute function public.set_updated_at();

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at before update on public.products for each row execute function public.set_updated_at();

drop trigger if exists set_app_settings_updated_at on public.app_settings;
create trigger set_app_settings_updated_at before update on public.app_settings for each row execute function public.set_updated_at();

drop trigger if exists set_products_status_before_write on public.products;
create trigger set_products_status_before_write before insert or update of stok, stok_minimum on public.products for each row execute function public.set_product_status();

drop trigger if exists before_stock_in_insert on public.stock_in;
create trigger before_stock_in_insert before insert on public.stock_in for each row execute function public.before_stock_in_insert();

drop trigger if exists after_stock_in_insert on public.stock_in;
create trigger after_stock_in_insert after insert on public.stock_in for each row execute function public.after_stock_in_insert();

drop trigger if exists before_stock_out_insert on public.stock_out;
create trigger before_stock_out_insert before insert on public.stock_out for each row execute function public.before_stock_out_insert();

drop trigger if exists after_stock_out_insert on public.stock_out;
create trigger after_stock_out_insert after insert on public.stock_out for each row execute function public.after_stock_out_insert();

drop trigger if exists before_stock_opname_insert on public.stock_opname;
create trigger before_stock_opname_insert before insert on public.stock_opname for each row execute function public.before_stock_opname_insert();

drop trigger if exists after_stock_opname_insert on public.stock_opname;
create trigger after_stock_opname_insert after insert on public.stock_opname for each row execute function public.after_stock_opname_insert();

drop trigger if exists audit_categories_changes on public.categories;
create trigger audit_categories_changes after insert or update or delete on public.categories for each row execute function public.audit_master_changes();

drop trigger if exists audit_suppliers_changes on public.suppliers;
create trigger audit_suppliers_changes after insert or update or delete on public.suppliers for each row execute function public.audit_master_changes();

drop trigger if exists audit_customers_changes on public.customers;
create trigger audit_customers_changes after insert or update or delete on public.customers for each row execute function public.audit_master_changes();

drop trigger if exists audit_products_changes on public.products;
create trigger audit_products_changes after insert or update or delete on public.products for each row execute function public.audit_master_changes();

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

-- Profiles
drop policy if exists "profiles_select_active_users" on public.profiles;
create policy "profiles_select_active_users" on public.profiles
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check (id = auth.uid());

drop policy if exists "profiles_update_own_or_super_admin" on public.profiles;
create policy "profiles_update_own_or_super_admin" on public.profiles
for update to authenticated
using (id = auth.uid() or public.has_any_role(array['super_admin']))
with check (id = auth.uid() or public.has_any_role(array['super_admin']));

drop policy if exists "profiles_delete_super_admin" on public.profiles;
create policy "profiles_delete_super_admin" on public.profiles
for delete to authenticated
using (public.has_any_role(array['super_admin']));

-- Categories
drop policy if exists "categories_select_authenticated" on public.categories;
create policy "categories_select_authenticated" on public.categories
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "categories_insert_manager" on public.categories;
create policy "categories_insert_manager" on public.categories
for insert to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "categories_update_manager" on public.categories;
create policy "categories_update_manager" on public.categories
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "categories_delete_manager" on public.categories;
create policy "categories_delete_manager" on public.categories
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Suppliers
drop policy if exists "suppliers_select_authenticated" on public.suppliers;
create policy "suppliers_select_authenticated" on public.suppliers
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "suppliers_insert_manager" on public.suppliers;
create policy "suppliers_insert_manager" on public.suppliers
for insert to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "suppliers_update_manager" on public.suppliers;
create policy "suppliers_update_manager" on public.suppliers
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "suppliers_delete_manager" on public.suppliers;
create policy "suppliers_delete_manager" on public.suppliers
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Customers
drop policy if exists "customers_select_authenticated" on public.customers;
create policy "customers_select_authenticated" on public.customers
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "customers_insert_manager" on public.customers;
create policy "customers_insert_manager" on public.customers
for insert to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "customers_update_manager" on public.customers;
create policy "customers_update_manager" on public.customers
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "customers_delete_manager" on public.customers;
create policy "customers_delete_manager" on public.customers
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Products
drop policy if exists "products_select_authenticated" on public.products;
create policy "products_select_authenticated" on public.products
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "products_insert_manager" on public.products;
create policy "products_insert_manager" on public.products
for insert to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "products_update_manager" on public.products;
create policy "products_update_manager" on public.products
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "products_delete_manager" on public.products;
create policy "products_delete_manager" on public.products
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Stock In
drop policy if exists "stock_in_select_authenticated" on public.stock_in;
create policy "stock_in_select_authenticated" on public.stock_in
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_in_insert_transactor" on public.stock_in;
create policy "stock_in_insert_transactor" on public.stock_in
for insert to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_in_update_manager" on public.stock_in;
create policy "stock_in_update_manager" on public.stock_in
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_in_delete_manager" on public.stock_in;
create policy "stock_in_delete_manager" on public.stock_in
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Stock Out
drop policy if exists "stock_out_select_authenticated" on public.stock_out;
create policy "stock_out_select_authenticated" on public.stock_out
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_out_insert_transactor" on public.stock_out;
create policy "stock_out_insert_transactor" on public.stock_out
for insert to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_out_update_manager" on public.stock_out;
create policy "stock_out_update_manager" on public.stock_out
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_out_delete_manager" on public.stock_out;
create policy "stock_out_delete_manager" on public.stock_out
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Stock Opname
drop policy if exists "stock_opname_select_authenticated" on public.stock_opname;
create policy "stock_opname_select_authenticated" on public.stock_opname
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "stock_opname_insert_transactor" on public.stock_opname;
create policy "stock_opname_insert_transactor" on public.stock_opname
for insert to authenticated
with check (public.can_transact(auth.uid()));

drop policy if exists "stock_opname_update_manager" on public.stock_opname;
create policy "stock_opname_update_manager" on public.stock_opname
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "stock_opname_delete_manager" on public.stock_opname;
create policy "stock_opname_delete_manager" on public.stock_opname
for delete to authenticated
using (public.can_manage_master(auth.uid()));

-- Activity Logs
drop policy if exists "activity_logs_select_authenticated" on public.activity_logs;
create policy "activity_logs_select_authenticated" on public.activity_logs
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "activity_logs_insert_authenticated" on public.activity_logs;
create policy "activity_logs_insert_authenticated" on public.activity_logs
for insert to authenticated
with check (public.is_active_user(auth.uid()));

drop policy if exists "activity_logs_delete_super_admin" on public.activity_logs;
create policy "activity_logs_delete_super_admin" on public.activity_logs
for delete to authenticated
using (public.has_any_role(array['super_admin']));

-- App Settings
drop policy if exists "app_settings_select_authenticated" on public.app_settings;
create policy "app_settings_select_authenticated" on public.app_settings
for select to authenticated
using (public.is_active_user(auth.uid()));

drop policy if exists "app_settings_insert_manager" on public.app_settings;
create policy "app_settings_insert_manager" on public.app_settings
for insert to authenticated
with check (public.can_manage_master(auth.uid()));

drop policy if exists "app_settings_update_manager" on public.app_settings;
create policy "app_settings_update_manager" on public.app_settings
for update to authenticated
using (public.can_manage_master(auth.uid()))
with check (public.can_manage_master(auth.uid()));

drop policy if exists "app_settings_delete_super_admin" on public.app_settings;
create policy "app_settings_delete_super_admin" on public.app_settings
for delete to authenticated
using (public.has_any_role(array['super_admin']));

-- =====================================================
-- Storage bucket and policies for product images
-- =====================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
for select to public
using (bucket_id = 'product-images');

drop policy if exists "product_images_authenticated_upload" on storage.objects;
create policy "product_images_authenticated_upload" on storage.objects
for insert to authenticated
with check (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));

drop policy if exists "product_images_authenticated_update" on storage.objects;
create policy "product_images_authenticated_update" on storage.objects
for update to authenticated
using (bucket_id = 'product-images' and public.can_manage_master(auth.uid()))
with check (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));

drop policy if exists "product_images_authenticated_delete" on storage.objects;
create policy "product_images_authenticated_delete" on storage.objects
for delete to authenticated
using (bucket_id = 'product-images' and public.can_manage_master(auth.uid()));

-- =====================================================
-- Seed data
-- =====================================================

insert into public.app_settings (nama_aplikasi, nama_perusahaan, alamat, email, telepon)
values ('GudangPro', 'PT GudangPro Indonesia', 'Jl. Logistik No. 10, Jakarta', 'admin@gudangpro.local', '+62 21 555 0101')
on conflict do nothing;

insert into public.categories (id, nama_kategori, deskripsi) values
  ('11111111-1111-1111-1111-111111111111', 'Elektronik', 'Perangkat elektronik dan aksesoris gudang'),
  ('22222222-2222-2222-2222-222222222222', 'Peralatan Kantor', 'ATK dan perlengkapan kantor'),
  ('33333333-3333-3333-3333-333333333333', 'Bahan Baku', 'Material produksi utama'),
  ('44444444-4444-4444-4444-444444444444', 'Sparepart', 'Suku cadang mesin dan kendaraan'),
  ('55555555-5555-5555-5555-555555555555', 'Packaging', 'Karton, bubble wrap, dan material kemasan')
on conflict (id) do nothing;

insert into public.suppliers (id, nama_supplier, nama_kontak, email, telepon, alamat, catatan) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'PT Sumber Makmur', 'Budi Santoso', 'budi@sumbermakmur.co.id', '+62 812 1111 2222', 'Jakarta Barat', 'Supplier utama elektronik'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'CV Logistik Prima', 'Siti Aminah', 'siti@logistikprima.co.id', '+62 813 3333 4444', 'Bekasi', 'Pengiriman cepat Jabodetabek'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'UD Mitra Packaging', 'Andi Wijaya', 'andi@mitrapackaging.co.id', '+62 811 5555 6666', 'Tangerang', 'Material packaging'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'PT Mesin Nusantara', 'Rina Lestari', 'rina@mesinnusantara.co.id', '+62 812 7777 8888', 'Bandung', 'Sparepart mesin')
on conflict (id) do nothing;

insert into public.customers (id, nama_customer, email, telepon, alamat, catatan) values
  ('10101010-1010-1010-1010-101010101010', 'Cabang Jakarta Selatan', 'jaksel@company.local', '+62 21 7777 1001', 'Jakarta Selatan', 'Cabang retail'),
  ('20202020-2020-2020-2020-202020202020', 'Cabang Bandung', 'bandung@company.local', '+62 22 8888 2002', 'Bandung', 'Cabang Jawa Barat'),
  ('30303030-3030-3030-3030-303030303030', 'Divisi Produksi', 'produksi@company.local', '+62 21 9999 3003', 'Pabrik Utama', 'Internal request'),
  ('40404040-4040-4040-4040-404040404040', 'Customer Enterprise A', 'purchasing@enterprise-a.local', '+62 812 4444 1111', 'Surabaya', 'B2B customer')
on conflict (id) do nothing;

insert into public.products (
  id, kode_barang, nama_barang, kategori_id, supplier_id, satuan, stok, stok_minimum,
  harga_beli, harga_jual, lokasi_rak, deskripsi
) values
  ('90000000-0000-0000-0000-000000000001', 'BRG-ELK-001', 'Barcode Scanner Zebra DS2208', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'unit', 18, 5, 1250000, 1550000, 'A1-01', 'Scanner barcode untuk kasir dan gudang'),
  ('90000000-0000-0000-0000-000000000002', 'BRG-ELK-002', 'Thermal Printer Label 4 Inch', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'unit', 4, 5, 1850000, 2250000, 'A1-02', 'Printer label pengiriman'),
  ('90000000-0000-0000-0000-000000000003', 'BRG-ATK-001', 'Kertas A4 80gsm', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'rim', 120, 20, 52000, 65000, 'B2-01', 'Kertas kantor premium'),
  ('90000000-0000-0000-0000-000000000004', 'BRG-BBK-001', 'Aluminium Sheet 2mm', '33333333-3333-3333-3333-333333333333', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'lembar', 0, 10, 175000, 220000, 'C3-04', 'Bahan baku produksi'),
  ('90000000-0000-0000-0000-000000000005', 'BRG-SPR-001', 'Bearing 6204 ZZ', '44444444-4444-4444-4444-444444444444', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'pcs', 35, 10, 28000, 40000, 'D1-02', 'Suku cadang mesin'),
  ('90000000-0000-0000-0000-000000000006', 'BRG-PKG-001', 'Karton Box 40x30x30', '55555555-5555-5555-5555-555555555555', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'pcs', 250, 50, 6500, 9500, 'E4-01', 'Karton pengiriman standar')
on conflict (id) do nothing;

-- Recalculate seeded product statuses
update public.products
set status = public.calculate_product_status(stok, stok_minimum),
    updated_at = now();

-- =====================================================
-- Notes:
-- 1. User baru otomatis dibuat sebagai role staff_gudang jika metadata role tidak dikirim.
-- 2. Untuk bootstrap Super Admin pertama, jalankan setelah register:
--    update public.profiles set role = 'super_admin' where email = 'email-anda@example.com';
-- 3. Jangan pernah expose SUPABASE_SERVICE_ROLE_KEY ke client.
-- =====================================================
