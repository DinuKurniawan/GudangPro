import { z } from 'zod';
import { ROLE_OPTIONS } from '@/lib/constants/roles';

const optionalEmail = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .pipe(z.string().email('Format email tidak valid').optional());

export const loginSchema = z.object({
  email: z.string().trim().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter')
});

export const registerSchema = z
  .object({
    nama_lengkap: z.string().trim().min(2, 'Nama wajib diisi'),
    email: z.string().trim().email('Email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirm_password: z.string().min(6, 'Konfirmasi password wajib diisi')
  })
  .refine((data) => data.password === data.confirm_password, {
    path: ['confirm_password'],
    message: 'Konfirmasi password tidak sama'
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email tidak valid')
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirm_password: z.string().min(6, 'Konfirmasi password wajib diisi')
  })
  .refine((data) => data.password === data.confirm_password, {
    path: ['confirm_password'],
    message: 'Konfirmasi password tidak sama'
  });

export const productSchema = z.object({
  kode_barang: z.string().trim().optional(),
  nama_barang: z.string().trim().min(2, 'Nama barang wajib diisi'),
  kategori_id: z.string().uuid('Kategori wajib dipilih'),
  supplier_id: z.string().uuid('Supplier wajib dipilih').optional().or(z.literal('')),
  satuan: z.string().trim().min(1, 'Satuan wajib diisi'),
  stok: z.coerce.number().int().min(0, 'Stok minimal 0').default(0),
  stok_minimum: z.coerce.number().int().min(0, 'Stok minimum minimal 0'),
  harga_beli: z.coerce.number().min(0, 'Harga beli minimal 0'),
  harga_jual: z.coerce.number().min(0, 'Harga jual minimal 0'),
  lokasi_rak: z.string().trim().optional(),
  deskripsi: z.string().trim().optional(),
  gambar_url: z.string().url().optional().or(z.literal(''))
});

export const categorySchema = z.object({
  nama_kategori: z.string().trim().min(2, 'Nama kategori wajib diisi'),
  deskripsi: z.string().trim().optional()
});

export const supplierSchema = z.object({
  nama_supplier: z.string().trim().min(2, 'Nama supplier wajib diisi'),
  nama_kontak: z.string().trim().optional(),
  email: optionalEmail,
  telepon: z.string().trim().optional(),
  alamat: z.string().trim().optional(),
  catatan: z.string().trim().optional()
});

export const customerSchema = z.object({
  nama_customer: z.string().trim().min(2, 'Nama customer wajib diisi'),
  email: optionalEmail,
  telepon: z.string().trim().optional(),
  alamat: z.string().trim().optional(),
  catatan: z.string().trim().optional()
});

export const stockInSchema = z.object({
  barang_id: z.string().uuid('Barang wajib dipilih'),
  supplier_id: z.string().uuid('Supplier wajib dipilih'),
  jumlah: z.coerce.number().int().positive('Jumlah masuk harus lebih dari 0'),
  harga_beli: z.coerce.number().min(0, 'Harga beli minimal 0'),
  tanggal_masuk: z.string().min(1, 'Tanggal masuk wajib diisi'),
  catatan: z.string().trim().optional()
});

export const stockOutSchema = z.object({
  barang_id: z.string().uuid('Barang wajib dipilih'),
  customer_id: z.string().uuid('Customer wajib dipilih'),
  jumlah: z.coerce.number().int().positive('Jumlah keluar harus lebih dari 0'),
  tanggal_keluar: z.string().min(1, 'Tanggal keluar wajib diisi'),
  keperluan: z.string().trim().optional(),
  catatan: z.string().trim().optional()
});

export const stockOpnameSchema = z.object({
  barang_id: z.string().uuid('Barang wajib dipilih'),
  stok_fisik: z.coerce.number().int().min(0, 'Stok fisik minimal 0'),
  tanggal_opname: z.string().min(1, 'Tanggal opname wajib diisi'),
  catatan: z.string().trim().optional()
});

export const profileSchema = z.object({
  nama_lengkap: z.string().trim().min(2, 'Nama wajib diisi'),
  avatar_url: z.string().url().optional().or(z.literal(''))
});

export const updatePasswordSchema = resetPasswordSchema;

export const appSettingsSchema = z.object({
  nama_aplikasi: z.string().trim().min(2, 'Nama aplikasi wajib diisi'),
  nama_perusahaan: z.string().trim().min(2, 'Nama perusahaan wajib diisi'),
  logo_url: z.string().url().optional().or(z.literal('')),
  alamat: z.string().trim().optional(),
  email: optionalEmail,
  telepon: z.string().trim().optional()
});

export const userManagementSchema = z.object({
  role: z.enum(ROLE_OPTIONS.map((option) => option.value) as ['super_admin', 'admin_gudang', 'staff_gudang', 'viewer']),
  status: z.enum(['active', 'inactive'])
});

export const reportFilterSchema = z.object({
  start: z.string().optional(),
  end: z.string().optional(),
  kategori_id: z.string().optional(),
  supplier_id: z.string().optional()
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type SupplierInput = z.infer<typeof supplierSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type StockInInput = z.infer<typeof stockInSchema>;
export type StockOutInput = z.infer<typeof stockOutSchema>;
export type StockOpnameInput = z.infer<typeof stockOpnameSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;
