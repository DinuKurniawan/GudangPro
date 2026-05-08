-- GudangPro seed data
-- Safe to run repeatedly.

insert into public.categories (id, nama_kategori, deskripsi)
values
  ('10000000-0000-0000-0000-000000000001', 'Elektronik', 'Perangkat elektronik dan aksesoris kerja'),
  ('10000000-0000-0000-0000-000000000002', 'ATK', 'Alat tulis kantor dan perlengkapan administrasi'),
  ('10000000-0000-0000-0000-000000000003', 'Furniture', 'Meja, kursi, dan perlengkapan ruang kerja'),
  ('10000000-0000-0000-0000-000000000004', 'Sparepart', 'Suku cadang dan komponen pendukung operasional'),
  ('10000000-0000-0000-0000-000000000005', 'Peralatan', 'Peralatan gudang dan fasilitas kantor')
on conflict (id) do nothing;

insert into public.suppliers (id, nama_supplier, nama_kontak, email, telepon, alamat, catatan)
values
  ('20000000-0000-0000-0000-000000000001', 'PT Sumber Makmur', 'Budi Santoso', 'sales@sumbermakmur.co.id', '0215551001', 'Jakarta Barat', 'Supplier utama perangkat elektronik'),
  ('20000000-0000-0000-0000-000000000002', 'CV Maju Jaya', 'Siti Aminah', 'admin@majujaya.co.id', '0215551002', 'Bekasi', 'Supplier ATK dan kebutuhan kantor'),
  ('20000000-0000-0000-0000-000000000003', 'PT Sentosa Abadi', 'Andi Wijaya', 'sales@sentosaabadi.co.id', '0215551003', 'Tangerang', 'Supplier furniture kantor'),
  ('20000000-0000-0000-0000-000000000004', 'UD Berkah Mandiri', 'Rina Lestari', 'order@berkahmandiri.co.id', '0215551004', 'Depok', 'Supplier sparepart dan kabel'),
  ('20000000-0000-0000-0000-000000000005', 'PT Logistik Nusantara', 'Dedi Kurniawan', 'support@logistiknusantara.co.id', '0215551005', 'Jakarta Utara', 'Supplier peralatan gudang')
on conflict (id) do nothing;

insert into public.customers (id, nama_customer, email, telepon, alamat, catatan)
values
  ('30000000-0000-0000-0000-000000000001', 'Divisi Operasional', 'operasional@gudangpro.com', '081234560001', 'Jakarta, Indonesia', 'Kebutuhan operasional pusat'),
  ('30000000-0000-0000-0000-000000000002', 'Divisi IT', 'it@gudangpro.com', '081234560002', 'Jakarta, Indonesia', 'Kebutuhan perangkat IT'),
  ('30000000-0000-0000-0000-000000000003', 'Cabang Bandung', 'bandung@gudangpro.com', '081234560003', 'Bandung, Indonesia', 'Distribusi cabang Bandung'),
  ('30000000-0000-0000-0000-000000000004', 'Cabang Surabaya', 'surabaya@gudangpro.com', '081234560004', 'Surabaya, Indonesia', 'Distribusi cabang Surabaya'),
  ('30000000-0000-0000-0000-000000000005', 'Cabang Medan', 'medan@gudangpro.com', '081234560005', 'Medan, Indonesia', 'Distribusi cabang Medan')
on conflict (id) do nothing;

insert into public.products (
  id,
  kode_barang,
  nama_barang,
  kategori_id,
  supplier_id,
  satuan,
  stok,
  stok_minimum,
  harga_beli,
  harga_jual,
  lokasi_rak,
  deskripsi,
  gambar_url
)
values
  ('40000000-0000-0000-0000-000000000001', 'BRG-001', 'Laptop Lenovo ThinkPad', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'unit', 12, 3, 9500000, 11250000, 'A-01-01', 'Laptop bisnis untuk operasional kantor', null),
  ('40000000-0000-0000-0000-000000000002', 'BRG-002', 'Mouse Wireless Logitech', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'pcs', 40, 10, 125000, 175000, 'A-01-02', 'Mouse wireless standar kantor', null),
  ('40000000-0000-0000-0000-000000000003', 'BRG-003', 'Keyboard Mechanical', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'pcs', 18, 5, 450000, 650000, 'A-01-03', 'Keyboard mechanical untuk workstation', null),
  ('40000000-0000-0000-0000-000000000004', 'BRG-004', 'Kertas A4 80gsm', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'rim', 150, 25, 52000, 65000, 'B-02-01', 'Kertas A4 80gsm untuk kebutuhan dokumen', null),
  ('40000000-0000-0000-0000-000000000005', 'BRG-005', 'Pulpen Standard', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'box', 75, 15, 25000, 40000, 'B-02-02', 'Pulpen standard isi 12 pcs per box', null),
  ('40000000-0000-0000-0000-000000000006', 'BRG-006', 'Kursi Kantor Ergonomis', '10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 'unit', 8, 2, 850000, 1200000, 'C-03-01', 'Kursi kerja ergonomis dengan armrest', null),
  ('40000000-0000-0000-0000-000000000007', 'BRG-007', 'Meja Kerja', '10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 'unit', 5, 2, 950000, 1350000, 'C-03-02', 'Meja kerja kantor 120 cm', null),
  ('40000000-0000-0000-0000-000000000008', 'BRG-008', 'Kabel HDMI', '10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', 'pcs', 30, 8, 45000, 75000, 'D-04-01', 'Kabel HDMI 2 meter', null),
  ('40000000-0000-0000-0000-000000000009', 'BRG-009', 'Monitor LED 24 Inch', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'unit', 10, 3, 1450000, 1850000, 'A-01-04', 'Monitor LED 24 inch full HD', null),
  ('40000000-0000-0000-0000-000000000010', 'BRG-010', 'Rak Gudang Besi', '10000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000005', 'unit', 4, 2, 1250000, 1650000, 'E-05-01', 'Rak besi heavy duty untuk gudang', null)
on conflict (kode_barang) do nothing;

insert into public.app_settings (
  id,
  nama_aplikasi,
  nama_perusahaan,
  alamat,
  email,
  telepon
)
values (
  '50000000-0000-0000-0000-000000000001',
  'GudangPro',
  'PT GudangPro Indonesia',
  'Jakarta, Indonesia',
  'admin@gudangpro.com',
  '081234567890'
)
on conflict (id) do nothing;
