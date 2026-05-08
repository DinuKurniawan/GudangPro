# Fix untuk Error "Gagal menyimpan barang masuk/keluar"

## Masalah (Problem)
Ketika staff gudang mencoba menyimpan transaksi barang masuk atau barang keluar, muncul error:
- "Gagal menyimpan barang masuk - Terjadi kesalahan, Silakan coba lagi."
- "Gagal menyimpan barang keluar - Terjadi kesalahan, Silakan coba lagi."

## Akar Penyebab (Root Cause)
Masalah terletak pada trigger dan RLS (Row Level Security) policy di Supabase:

1. **Barang masuk**: trigger `after_stock_in_insert()` harus update stok `products`, tetapi perlu berjalan dengan hak yang tepat.
2. **Barang keluar**: flow insert tetap perlu policy `products` yang mendukung transaksi agar proses lock/update stok tidak ditolak.

Hasilnya: **Trigger UPDATE gagal → INSERT transaksi ditolak**

## Solusi (Solution)
Tambahkan migration untuk memperbaiki trigger barang masuk dan policy barang keluar di Supabase.

### Langkah-Langkah (Steps):

#### 1. Buka Supabase Dashboard
- Kunjungi: https://app.supabase.com
- Login ke akun Anda
- Pilih project "gudang-pro" (aksxpzyveikmrifpxnko)

#### 2. Buka SQL Editor
- Klik menu **SQL Editor** di sidebar kiri
- Klik **New Query**

#### 3. Tempel SQL Migration Berikut:
```sql
-- Fix stock transaction save errors for barang masuk and keluar

create or replace function public.after_stock_in_insert()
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

  insert into public.activity_logs(user_id, aktivitas, tabel, data_id)
  values (new.user_id, 'Menambahkan barang masuk ' || new.nomor_transaksi, 'stock_in', new.id);

  return new;
end;
$$;

drop policy if exists "products_update_manager_or_transactor" on public.products;
drop policy if exists "products_update_manager" on public.products;

create policy "products_update_manager_or_transactor"
on public.products
for update
to authenticated
using (
  public.can_manage_master(auth.uid())
  or public.can_transact(auth.uid())
)
with check (
  public.can_manage_master(auth.uid())
);
```

#### 4. Jalankan Query
- Klik tombol **Run** (atau tekan Ctrl+Enter)
- Tunggu hingga muncul pesan "Successfully executed"

#### 5. Verifikasi
- Kembali ke aplikasi GudangPro
- Coba input barang masuk dan barang keluar lagi
- Error seharusnya sudah teratasi ✅

## Penjelasan Teknis (Technical Details)

### Yang Berubah:
- Trigger barang masuk sekarang berjalan sebagai `security definer`, jadi update stok ke `products` tidak lagi ditolak RLS.
- Policy `products` tetap mengizinkan alur transaksi barang keluar tanpa membuka update produk langsung ke staff.

### Mengapa Ini Aman?
- ✅ Staff gudang tetap **tidak bisa** langsung memanipulasi stok produk
- ✅ Staff gudang dapat **menggunakan** fitur barang masuk/keluar (via trigger)
- ✅ Trigger berjalan dengan `security definer` sehingga aman
- ✅ Perubahan stok tetap tercatat dengan benar di database

## Jika Problem Masih Terjadi

Hubungi developer dan berikan informasi:
1. Browser console error (F12 → Console tab)
2. Supabase error logs (Supabase Dashboard → Logs)
3. Data yang dicoba disimpan (barang, jumlah, tgl, dll)

---
**Status**: Terfix pada file migration: `supabase/migrations/0004_fix_stock_transactions.sql`
