# GudangPro

**GudangPro** adalah aplikasi **Smart Warehouse Management System** berbasis **Next.js App Router, TypeScript, Tailwind CSS, dan Supabase**.

## Fitur Utama

- Supabase Auth: login, register, forgot/reset password, logout, session handling.
- Role-based access control: Super Admin, Admin Gudang, Staff Gudang, Viewer.
- Dashboard analytics: statistik, line/bar/pie chart, stok kritis, transaksi terbaru, aktivitas user.
- CRUD barang, kategori, supplier, customer.
- Upload gambar produk ke Supabase Storage (`product-images`).
- Barang masuk otomatis menambah stok.
- Barang keluar validasi stok tidak minus dan otomatis mengurangi stok.
- Stock opname menghitung selisih dan update stok fisik.
- Laporan stok/barang masuk/barang keluar/stok menipis dengan export PDF, Excel, print.
- User management, settings aplikasi/perusahaan, profile, update password.
- Dark/light mode, responsive sidebar, mobile drawer, toast notification, empty/loading state, 404, unauthorized, error boundary.

## Setup

1. Install dependency:

```bash
npm install
```

2. Buat project Supabase lalu copy env:

```bash
cp .env.example .env.local
```

Isi:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

> `SUPABASE_SERVICE_ROLE_KEY` hanya untuk server-side/admin route. Jangan expose ke client.

3. Jalankan migration SQL:

- Buka Supabase Dashboard → SQL Editor.
- Paste isi `supabase/migrations/0001_initial_schema.sql`.
- Run.

Migration akan membuat tabel, index, trigger, function, RLS policy, storage bucket, dan seed data dummy.

4. Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Seed Default Users

Default user dibuat melalui **Supabase Admin API**, bukan insert langsung ke `auth.users`, agar tetap mengikuti mekanisme Supabase Auth.

Pastikan environment berikut sudah benar:

```env
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Jalankan:

```bash
npm run seed:users
```

Akun demo yang dibuat:

| Role | Email | Password | Redirect Setelah Login |
|---|---|---|---|
| Super Admin | `superadmin@gudangpro.com` | `SuperAdmin123!` | `/dashboard` |
| Admin Gudang | `admin@gudangpro.com` | `AdminGudang123!` | `/dashboard` |
| Staff Gudang | `staff@gudangpro.com` | `StaffGudang123!` | `/dashboard/barang` |
| Viewer / Manager | `viewer@gudangpro.com` | `Viewer123!` | `/dashboard/laporan/stok` |

Script seed akan:

- Membuat akun di Supabase Auth dengan `supabase.auth.admin.createUser()`.
- Mengisi metadata `nama_lengkap` dan `role`.
- Mengaktifkan `email_confirm` agar user bisa langsung login.
- Upsert profile ke tabel `profiles`.
- Jika email sudah ada, script tidak gagal dan akan update metadata/profile.

## Bootstrap Super Admin

Register user pertama, lalu di Supabase SQL Editor jalankan:

```sql
update public.profiles
set role = 'super_admin'
where email = 'email-anda@example.com';
```

## Struktur Penting

```txt
src/
  app/
    (auth)/
    dashboard/
  components/
    layout/
    ui/
    dashboard/
    forms/
    tables/
    charts/
    shared/
  lib/
    supabase/
    validations/
    constants/
  services/
  types/
  middleware.ts
supabase/migrations/0001_initial_schema.sql
```

## Catatan Keamanan

- Semua route `/dashboard` diproteksi middleware Supabase.
- RLS aktif di seluruh tabel utama.
- Mutasi data divalidasi Zod dan dibatasi role.
- Storage upload produk dibatasi role manager master data.
- Akun default hanya untuk development/demo.
- Saat deploy production, password default wajib diganti atau akun default harus dinonaktifkan.
- Jangan pernah expose `SUPABASE_SERVICE_ROLE_KEY` di client component.
- Script seed hanya boleh dijalankan di local development atau server environment yang aman.
