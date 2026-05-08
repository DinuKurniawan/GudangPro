'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { calculateProductStatus, emptyToNull, generateCode } from '@/lib/utils';
import {
  appSettingsSchema,
  categorySchema,
  customerSchema,
  productSchema,
  profileSchema,
  stockInSchema,
  stockOpnameSchema,
  stockOutSchema,
  supplierSchema,
  updatePasswordSchema,
  userManagementSchema,
  type AppSettingsInput,
  type CategoryInput,
  type CustomerInput,
  type ProductInput,
  type ProfileInput,
  type StockInInput,
  type StockOpnameInput,
  type StockOutInput,
  type SupplierInput
} from '@/lib/validations/schemas';
import { requireAuth, requireRole } from '@/services/auth';
import type { UserRole } from '@/types/database';

type ActionResult = { ok: true; message: string; id?: string } | { ok: false; message: string };
type DbError = Error & { message: string };
type DbResult<T = unknown> = { data: T; error: DbError | null };
type DbBuilder<T = unknown> = PromiseLike<DbResult<T>> & {
  insert: (values: unknown, options?: unknown) => DbBuilder<T>;
  update: (values: unknown) => DbBuilder<T>;
  delete: () => DbBuilder<T>;
  upsert: (values: unknown, options?: unknown) => DbBuilder<T>;
  select: (columns?: string) => DbBuilder<T>;
  eq: (column: string, value: unknown) => DbBuilder<T>;
  single: () => Promise<DbResult<T>>;
};
type SupabaseMutationClient = {
  from: <T = unknown>(table: string) => DbBuilder<T>;
  auth: ReturnType<typeof createClient>['auth'];
};

const MASTER_ROLES: UserRole[] = ['super_admin', 'admin_gudang'];
const TRANSACTION_ROLES: UserRole[] = ['super_admin', 'admin_gudang', 'staff_gudang'];

function db(): SupabaseMutationClient {
  return createClient() as unknown as SupabaseMutationClient;
}

function adminDb(): SupabaseMutationClient {
  return createAdminClient() as unknown as SupabaseMutationClient;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return 'Terjadi kesalahan. Silakan coba lagi.';
}

export async function createCategory(values: CategoryInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = categorySchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('categories').insert({ nama_kategori: payload.nama_kategori, deskripsi: emptyToNull(payload.deskripsi) });
    if (error) throw error;
    revalidatePath('/dashboard/kategori');
    return { ok: true, message: 'Kategori berhasil ditambahkan.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateCategory(id: string, values: CategoryInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = categorySchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('categories').update({ nama_kategori: payload.nama_kategori, deskripsi: emptyToNull(payload.deskripsi) }).eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/kategori');
    return { ok: true, message: 'Kategori berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const supabase = db();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/kategori');
    return { ok: true, message: 'Kategori berhasil dihapus.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createSupplier(values: SupplierInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = supplierSchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('suppliers').insert({
      nama_supplier: payload.nama_supplier,
      nama_kontak: emptyToNull(payload.nama_kontak),
      email: emptyToNull(payload.email),
      telepon: emptyToNull(payload.telepon),
      alamat: emptyToNull(payload.alamat),
      catatan: emptyToNull(payload.catatan)
    });
    if (error) throw error;
    revalidatePath('/dashboard/supplier');
    return { ok: true, message: 'Supplier berhasil ditambahkan.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateSupplier(id: string, values: SupplierInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = supplierSchema.parse(values);
    const supabase = db();
    const { error } = await supabase
      .from('suppliers')
      .update({
        nama_supplier: payload.nama_supplier,
        nama_kontak: emptyToNull(payload.nama_kontak),
        email: emptyToNull(payload.email),
        telepon: emptyToNull(payload.telepon),
        alamat: emptyToNull(payload.alamat),
        catatan: emptyToNull(payload.catatan)
      })
      .eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/supplier');
    return { ok: true, message: 'Supplier berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function deleteSupplier(id: string): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const supabase = db();
    const { error } = await supabase.from('suppliers').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/supplier');
    return { ok: true, message: 'Supplier berhasil dihapus.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createCustomer(values: CustomerInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = customerSchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('customers').insert({
      nama_customer: payload.nama_customer,
      email: emptyToNull(payload.email),
      telepon: emptyToNull(payload.telepon),
      alamat: emptyToNull(payload.alamat),
      catatan: emptyToNull(payload.catatan)
    });
    if (error) throw error;
    revalidatePath('/dashboard/customer');
    return { ok: true, message: 'Customer berhasil ditambahkan.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateCustomer(id: string, values: CustomerInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = customerSchema.parse(values);
    const supabase = db();
    const { error } = await supabase
      .from('customers')
      .update({
        nama_customer: payload.nama_customer,
        email: emptyToNull(payload.email),
        telepon: emptyToNull(payload.telepon),
        alamat: emptyToNull(payload.alamat),
        catatan: emptyToNull(payload.catatan)
      })
      .eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/customer');
    return { ok: true, message: 'Customer berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const supabase = db();
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/customer');
    return { ok: true, message: 'Customer berhasil dihapus.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createProduct(values: ProductInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = productSchema.parse(values);
    const supabase = db();
    const kodeBarang = payload.kode_barang?.trim();
    const { data, error } = await supabase
      .from<{ id: string }>('products')
      .insert({
        ...(kodeBarang ? { kode_barang: kodeBarang } : {}),
        nama_barang: payload.nama_barang,
        kategori_id: payload.kategori_id,
        supplier_id: emptyToNull(payload.supplier_id),
        satuan: payload.satuan,
        stok: payload.stok,
        stok_minimum: payload.stok_minimum,
        harga_beli: payload.harga_beli,
        harga_jual: payload.harga_jual,
        lokasi_rak: emptyToNull(payload.lokasi_rak),
        deskripsi: emptyToNull(payload.deskripsi),
        gambar_url: emptyToNull(payload.gambar_url),
        status: calculateProductStatus(payload.stok, payload.stok_minimum)
      })
      .select('id')
      .single();
    if (error) throw error;
    revalidatePath('/dashboard/barang');
    return { ok: true, message: 'Barang berhasil ditambahkan.', id: data.id };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateProduct(id: string, values: ProductInput): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const payload = productSchema.parse(values);
    const supabase = db();
    const kodeBarang = payload.kode_barang?.trim();
    const { error } = await supabase
      .from('products')
      .update({
        ...(kodeBarang ? { kode_barang: kodeBarang } : {}),
        nama_barang: payload.nama_barang,
        kategori_id: payload.kategori_id,
        supplier_id: emptyToNull(payload.supplier_id),
        satuan: payload.satuan,
        stok: payload.stok,
        stok_minimum: payload.stok_minimum,
        harga_beli: payload.harga_beli,
        harga_jual: payload.harga_jual,
        lokasi_rak: emptyToNull(payload.lokasi_rak),
        deskripsi: emptyToNull(payload.deskripsi),
        gambar_url: emptyToNull(payload.gambar_url),
        status: calculateProductStatus(payload.stok, payload.stok_minimum)
      })
      .eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/barang');
    revalidatePath(`/dashboard/barang/${id}`);
    return { ok: true, message: 'Barang berhasil diperbarui.', id };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    await requireRole(MASTER_ROLES);
    const supabase = db();
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/barang');
    return { ok: true, message: 'Barang berhasil dihapus.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createStockIn(values: StockInInput): Promise<ActionResult> {
  try {
    const profile = await requireRole(TRANSACTION_ROLES);
    const payload = stockInSchema.parse(values);
    const supabase = adminDb();
    const { data, error } = await supabase
      .from<{ id: string }>('stock_in')
      .insert({
        nomor_transaksi: generateCode('BM'),
        barang_id: payload.barang_id,
        supplier_id: payload.supplier_id,
        jumlah: payload.jumlah,
        harga_beli: payload.harga_beli,
        total_harga: payload.jumlah * payload.harga_beli,
        tanggal_masuk: payload.tanggal_masuk,
        catatan: emptyToNull(payload.catatan),
        user_id: profile.id
      })
      .select('id')
      .single();
    if (error) throw error;
    // Batch revalidation - only revalidate necessary paths
    revalidatePath('/dashboard/barang-masuk');
    revalidatePath('/dashboard/barang');
    revalidatePath('/dashboard/laporan/barang-masuk');
    return { ok: true, message: 'Barang masuk berhasil disimpan.', id: data.id };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createStockOut(values: StockOutInput): Promise<ActionResult> {
  try {
    const profile = await requireRole(TRANSACTION_ROLES);
    const payload = stockOutSchema.parse(values);
    const supabase = adminDb();
    
    // Get product stock before insert to validate
    const { data: product, error: productError } = await supabase
      .from<{ stok: number }>('products')
      .select('stok')
      .eq('id', payload.barang_id)
      .single();
    
    if (productError) throw new Error('Barang tidak ditemukan');
    if (!product) throw new Error('Barang tidak ditemukan');
    
    // Validate stock before attempting insert
    if (payload.jumlah > product.stok) {
      return { ok: false, message: `Stok tidak mencukupi. Stok tersedia: ${product.stok}, jumlah keluar: ${payload.jumlah}` };
    }
    
    const { data, error } = await supabase
      .from<{ id: string }>('stock_out')
      .insert({
        nomor_transaksi: generateCode('BK'),
        barang_id: payload.barang_id,
        customer_id: payload.customer_id,
        jumlah: payload.jumlah,
        tanggal_keluar: payload.tanggal_keluar,
        keperluan: emptyToNull(payload.keperluan),
        catatan: emptyToNull(payload.catatan),
        user_id: profile.id
      })
      .select('id')
      .single();
    if (error) throw error;
    // Batch revalidation - only revalidate necessary paths
    revalidatePath('/dashboard/barang-keluar');
    revalidatePath('/dashboard/barang');
    revalidatePath('/dashboard/laporan/barang-keluar');
    return { ok: true, message: 'Barang keluar berhasil disimpan.', id: data.id };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function createStockOpname(values: StockOpnameInput): Promise<ActionResult> {
  try {
    const profile = await requireRole(TRANSACTION_ROLES);
    const payload = stockOpnameSchema.parse(values);
    const supabase = adminDb();
    const { data: product, error: productError } = await supabase.from<{ stok: number }>('products').select('stok').eq('id', payload.barang_id).single();
    if (productError) throw productError;
    const stokSistem = product.stok;
    const { data, error } = await supabase
      .from<{ id: string }>('stock_opname')
      .insert({
        barang_id: payload.barang_id,
        stok_sistem: stokSistem,
        stok_fisik: payload.stok_fisik,
        selisih: payload.stok_fisik - stokSistem,
        tanggal_opname: payload.tanggal_opname,
        catatan: emptyToNull(payload.catatan),
        user_id: profile.id
      })
      .select('id')
      .single();
    if (error) throw error;
    revalidatePath('/dashboard/stock-opname');
    revalidatePath('/dashboard/barang');
    revalidatePath('/dashboard');
    return { ok: true, message: 'Stock opname berhasil disimpan.', id: data.id };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateProfile(values: ProfileInput): Promise<ActionResult> {
  try {
    const profile = await requireAuth();
    const payload = profileSchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('profiles').update({ nama_lengkap: payload.nama_lengkap, avatar_url: emptyToNull(payload.avatar_url) }).eq('id', profile.id);
    if (error) throw error;
    revalidatePath('/dashboard/profile');
    return { ok: true, message: 'Profil berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updatePassword(values: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const payload = updatePasswordSchema.parse(values);
    const supabase = db();
    const { error } = await supabase.auth.updateUser({ password: payload.password });
    if (error) throw error;
    return { ok: true, message: 'Password berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateUserManagement(id: string, values: unknown): Promise<ActionResult> {
  try {
    await requireRole(['super_admin']);
    const payload = userManagementSchema.parse(values);
    const supabase = db();
    const { error } = await supabase.from('profiles').update({ role: payload.role, status: payload.status }).eq('id', id);
    if (error) throw error;
    revalidatePath('/dashboard/users');
    return { ok: true, message: 'User berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function updateAppSettings(id: string | null, values: AppSettingsInput): Promise<ActionResult> {
  try {
    await requireRole(['super_admin']);
    const payload = appSettingsSchema.parse(values);
    const supabase = db();
    const body = {
      nama_aplikasi: payload.nama_aplikasi,
      nama_perusahaan: payload.nama_perusahaan,
      logo_url: emptyToNull(payload.logo_url),
      alamat: emptyToNull(payload.alamat),
      email: emptyToNull(payload.email),
      telepon: emptyToNull(payload.telepon)
    };
    const result = id ? await supabase.from('app_settings').update(body).eq('id', id) : await supabase.from('app_settings').insert(body);
    if (result.error) throw result.error;
    revalidatePath('/dashboard/settings');
    return { ok: true, message: 'Pengaturan berhasil diperbarui.' };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

export async function goToDashboard() {
  redirect('/dashboard');
}
