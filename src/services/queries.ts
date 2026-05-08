import { unstable_noStore as noStore } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  type PaginatedResult,
  normalizePaginationParams,
  createPaginatedResult,
  DEFAULT_PAGE_LIMIT,
} from '@/lib/pagination';
import type {
  ActivityLog,
  AppSetting,
  Category,
  Customer,
  ProductWithRelations,
  Profile,
  StockInWithRelations,
  StockOpnameWithRelations,
  StockOutWithRelations,
  Supplier
} from '@/types/database';

export type QueryResult<T> = {
  data: T;
  error: string | null;
};

export type DashboardStats = {
  totalProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  totalCustomers: number;
  totalStock: number;
  lowStock: number;
  outOfStock: number;
  stockInThisMonth: number;
  stockOutThisMonth: number;
};

type SupabaseResponse = {
  data?: unknown;
  error?: unknown;
  count?: number | null;
};

export function handleSupabaseError(error: unknown, context: string) {
  const message = getErrorMessage(error);
  console.error(`[src/services/queries.ts] ${context} Supabase error:`, error);
  return message;
}

export async function getCategories() {
  noStore();
  const supabase = createClient();
  const result = await resolveArray<Category>(
    'getCategories',
    supabase.from('categories').select('*').order('nama_kategori')
  );
  return result.data;
}

export async function getSuppliers() {
  noStore();
  const supabase = createClient();
  const result = await resolveArray<Supplier>(
    'getSuppliers',
    supabase.from('suppliers').select('*').order('nama_supplier')
  );
  return result.data;
}

export async function getCustomers() {
  noStore();
  const supabase = createClient();
  const result = await resolveArray<Customer>(
    'getCustomers',
    supabase.from('customers').select('*').order('nama_customer')
  );
  return result.data;
}

export async function getProductsResult(
  page: number = 1,
  limit: number = DEFAULT_PAGE_LIMIT
): Promise<QueryResult<PaginatedResult<ProductWithRelations>>> {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<ProductWithRelations>(
      'getProducts',
      supabase
        .from('products')
        .select(`
          *,
          categories(id, nama_kategori),
          suppliers(id, nama_supplier)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + normalizedLimit - 1)
    ),
    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  const paginatedResult = createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);

  return { data: paginatedResult, error: dataResult.error };
}

// Legacy function for backward compatibility - returns only data array (page 1, limit 100)
export async function getProductsResultLegacy(): Promise<QueryResult<ProductWithRelations[]>> {
  noStore();
  const supabase = createClient();
  return resolveArray<ProductWithRelations>(
    'getProductsLegacy',
    supabase
      .from('products')
      .select(`
        *,
        categories(id, nama_kategori),
        suppliers(id, nama_supplier)
      `)
      .order('created_at', { ascending: false })
      .limit(100)
  );
}

export async function getProducts(page: number = 1, limit: number = DEFAULT_PAGE_LIMIT) {
  const result = await getProductsResult(page, limit);
  return result.data;
}

export async function getProduct(id: string) {
  noStore();
  const supabase = createClient();
  const result = await resolveSingle<ProductWithRelations>(
    'getProduct',
    supabase
      .from('products')
      .select('*, categories(id,nama_kategori), suppliers(id,nama_supplier)')
      .eq('id', id)
      .maybeSingle()
  );
  return result.data;
}

// Legacy functions for backward compatibility
export async function getStockInsLegacy(): Promise<QueryResult<StockInWithRelations[]>> {
  noStore();
  const supabase = createClient();
  return resolveArray<StockInWithRelations>(
    'getStockInsLegacy',
    supabase
      .from('stock_in')
      .select('*, products(id,kode_barang,nama_barang,satuan), suppliers(id,nama_supplier), profiles(id,nama_lengkap,email)')
      .order('created_at', { ascending: false })
      .limit(100)
  );
}

export async function getStockOutsLegacy(): Promise<QueryResult<StockOutWithRelations[]>> {
  noStore();
  const supabase = createClient();
  return resolveArray<StockOutWithRelations>(
    'getStockOutsLegacy',
    supabase
      .from('stock_out')
      .select('*, products(id,kode_barang,nama_barang,satuan), customers(id,nama_customer), profiles(id,nama_lengkap,email)')
      .order('created_at', { ascending: false })
      .limit(100)
  );
}

export async function getStockOpnamesLegacy(): Promise<QueryResult<StockOpnameWithRelations[]>> {
  noStore();
  const supabase = createClient();
  return resolveArray<StockOpnameWithRelations>(
    'getStockOpnamesLegacy',
    supabase
      .from('stock_opname')
      .select('*, products(id,kode_barang,nama_barang,satuan), profiles(id,nama_lengkap,email)')
      .order('created_at', { ascending: false })
      .limit(100)
  );
}

export async function getProfilesLegacy(): Promise<QueryResult<Profile[]>> {
  noStore();
  const supabase = createClient();
  return resolveArray<Profile>(
    'getProfilesLegacy',
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100)
  );
}

export async function getStockIns(page: number = 1, limit: number = DEFAULT_PAGE_LIMIT) {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<StockInWithRelations>(
      'getStockIns',
      supabase
        .from('stock_in')
        .select('*, products(id,kode_barang,nama_barang,satuan), suppliers(id,nama_supplier), profiles(id,nama_lengkap,email)')
        .order('created_at', { ascending: false })
        .range(offset, offset + normalizedLimit - 1)
    ),
    supabase.from('stock_in').select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  return createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);
}

export async function getStockIn(id: string) {
  noStore();
  const supabase = createClient();
  const result = await resolveSingle<StockInWithRelations>(
    'getStockIn',
    supabase
      .from('stock_in')
      .select('*, products(id,kode_barang,nama_barang,satuan), suppliers(id,nama_supplier), profiles(id,nama_lengkap,email)')
      .eq('id', id)
      .maybeSingle()
  );
  return result.data;
}

export async function getStockOuts(page: number = 1, limit: number = DEFAULT_PAGE_LIMIT) {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<StockOutWithRelations>(
      'getStockOuts',
      supabase
        .from('stock_out')
        .select('*, products(id,kode_barang,nama_barang,satuan), customers(id,nama_customer), profiles(id,nama_lengkap,email)')
        .order('created_at', { ascending: false })
        .range(offset, offset + normalizedLimit - 1)
    ),
    supabase.from('stock_out').select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  return createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);
}

export async function getStockOut(id: string) {
  noStore();
  const supabase = createClient();
  const result = await resolveSingle<StockOutWithRelations>(
    'getStockOut',
    supabase
      .from('stock_out')
      .select('*, products(id,kode_barang,nama_barang,satuan), customers(id,nama_customer), profiles(id,nama_lengkap,email)')
      .eq('id', id)
      .maybeSingle()
  );
  return result.data;
}

export async function getStockOpnames(page: number = 1, limit: number = DEFAULT_PAGE_LIMIT) {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<StockOpnameWithRelations>(
      'getStockOpnames',
      supabase
        .from('stock_opname')
        .select('*, products(id,kode_barang,nama_barang,satuan), profiles(id,nama_lengkap,email)')
        .order('created_at', { ascending: false })
        .range(offset, offset + normalizedLimit - 1)
    ),
    supabase.from('stock_opname').select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  return createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);
}

export async function getActivityLogs(limit: number = 20, page: number = 1) {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<ActivityLog>(
      'getActivityLogs',
      supabase
        .from('activity_logs')
        .select('*, profiles(id,nama_lengkap,email)')
        .order('created_at', { ascending: false })
        .range(offset, offset + normalizedLimit - 1)
    ),
    supabase.from('activity_logs').select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  return createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);
}

export async function getRecentActivities(limit = 8) {
  const result = await getActivityLogs(limit, 1);
  return result.data;
}

export async function getLowStockProducts(limit = 8) {
  noStore();
  const supabase = createClient();
  const result = await resolveArray<ProductWithRelations>(
    'getLowStockProducts',
    supabase
      .from('products')
      .select(`
        *,
        categories(id, nama_kategori),
        suppliers(id, nama_supplier)
      `)
      .in('status', ['stok_menipis', 'habis'])
      .order('stok', { ascending: true })
      .limit(limit)
  );
  return result.data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  noStore();
  const supabase = createClient();
  const now = new Date();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

  // Get products for stats calculation
  const productsResult = await getProductsResult(1, 1000);
  const [categoriesRes, suppliersRes, customersRes, stockInRes, stockOutRes] = await Promise.all([
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('suppliers').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('stock_in').select('jumlah').gte('tanggal_masuk', startMonth).lte('tanggal_masuk', endMonth),
    supabase.from('stock_out').select('jumlah').gte('tanggal_keluar', startMonth).lte('tanggal_keluar', endMonth)
  ]);

  const products = productsResult.data.data;
  const stockInRows = readArray<{ jumlah: number }>(stockInRes, 'getDashboardStats.stock_in');
  const stockOutRows = readArray<{ jumlah: number }>(stockOutRes, 'getDashboardStats.stock_out');

  return {
    totalProducts: products.length,
    totalCategories: readCount(categoriesRes, 'getDashboardStats.categories'),
    totalSuppliers: readCount(suppliersRes, 'getDashboardStats.suppliers'),
    totalCustomers: readCount(customersRes, 'getDashboardStats.customers'),
    totalStock: products.reduce((sum, product) => sum + product.stok, 0),
    lowStock: products.filter((product) => product.status === 'stok_menipis').length,
    outOfStock: products.filter((product) => product.status === 'habis').length,
    stockInThisMonth: stockInRows.reduce((sum, item) => sum + item.jumlah, 0),
    stockOutThisMonth: stockOutRows.reduce((sum, item) => sum + item.jumlah, 0)
  };
}

export async function getProfiles(page: number = 1, limit: number = DEFAULT_PAGE_LIMIT) {
  noStore();
  const supabase = createClient();
  const { page: normalizedPage, limit: normalizedLimit, offset } = normalizePaginationParams(page, limit);

  const [dataResult, countResult] = await Promise.all([
    resolveArray<Profile>(
      'getProfiles',
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).range(offset, offset + normalizedLimit - 1)
    ),
    supabase.from('profiles').select('id', { count: 'exact', head: true })
  ]);

  const total = countResult.count ?? 0;
  return createPaginatedResult(dataResult.data, normalizedPage, normalizedLimit, total);
}

export async function getAppSettings() {
  noStore();
  const supabase = createClient();
  const result = await resolveSingle<AppSetting>(
    'getAppSettings',
    supabase.from('app_settings').select('*').order('created_at', { ascending: true }).limit(1).maybeSingle()
  );
  return result.data;
}

export async function getMasterDataOptions(): Promise<{
  categories: Category[];
  suppliers: Supplier[];
  customers: Customer[];
  products: ProductWithRelations[];
}> {
  const [categoriesResult, suppliersResult, customersResult, productsResult] = await Promise.all([
    resolveArray<Category>(
      'getCategories',
      createClient().from('categories').select('*').order('nama_kategori').limit(500)
    ),
    resolveArray<Supplier>(
      'getSuppliers',
      createClient().from('suppliers').select('*').order('nama_supplier').limit(500)
    ),
    resolveArray<Customer>(
      'getCustomers',
      createClient().from('customers').select('*').order('nama_customer').limit(500)
    ),
    resolveArray<ProductWithRelations>(
      'getProducts',
      createClient().from('products').select(`
        *,
        categories(id, nama_kategori),
        suppliers(id, nama_supplier)
      `).order('created_at', { ascending: false }).limit(500)
    )
  ]);

  return {
    categories: categoriesResult.data,
    suppliers: suppliersResult.data,
    customers: customersResult.data,
    products: productsResult.data
  };
}

async function resolveArray<T>(context: string, query: PromiseLike<SupabaseResponse>): Promise<QueryResult<T[]>> {
  try {
    const response = await query;
    if (response.error) {
      return { data: [], error: handleSupabaseError(response.error, context) };
    }

    return { data: Array.isArray(response.data) ? (response.data as T[]) : [], error: null };
  } catch (error) {
    return { data: [], error: handleSupabaseError(error, context) };
  }
}

async function resolveSingle<T>(context: string, query: PromiseLike<SupabaseResponse>): Promise<QueryResult<T | null>> {
  try {
    const response = await query;
    if (response.error) {
      return { data: null, error: handleSupabaseError(response.error, context) };
    }

    return { data: (response.data as T | null) ?? null, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error, context) };
  }
}

function readArray<T>(response: SupabaseResponse, context: string) {
  if (response.error) {
    handleSupabaseError(response.error, context);
    return [];
  }

  return Array.isArray(response.data) ? (response.data as T[]) : [];
}

function readCount(response: SupabaseResponse, context: string) {
  if (response.error) {
    handleSupabaseError(response.error, context);
    return 0;
  }

  return response.count ?? 0;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message ?? 'Gagal memuat data Supabase.');
  }
  return 'Gagal memuat data Supabase.';
}
