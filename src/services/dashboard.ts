import { endOfMonth, format, startOfMonth, subMonths } from 'date-fns';
import { unstable_noStore as noStore } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { monthKey } from '@/lib/utils';
import { getProductsResultLegacy, handleSupabaseError } from '@/services/queries';
import type { ActivityLog, ProductWithRelations } from '@/types/database';

type StockInPoint = { id?: string; jumlah: number; tanggal_masuk: string; created_at?: string | null; nomor_transaksi?: string | null };
type StockOutPoint = { id?: string; jumlah: number; tanggal_keluar: string; created_at?: string | null; nomor_transaksi?: string | null };

export async function getDashboardData() {
  noStore();
  const supabase = createClient();
  const now = new Date();
  const startMonth = format(startOfMonth(now), 'yyyy-MM-dd');
  const endMonth = format(endOfMonth(now), 'yyyy-MM-dd');
  const errors: string[] = [];

  const [productsRes, categoriesRes, suppliersRes, customersRes, stockInRes, stockOutRes, activitiesRes] = await Promise.all([
    getProductsResultLegacy(),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('suppliers').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('stock_in').select('id,jumlah,tanggal_masuk,created_at,nomor_transaksi,products(nama_barang)', { count: 'exact' }).gte('tanggal_masuk', startMonth).lte('tanggal_masuk', endMonth),
    supabase.from('stock_out').select('id,jumlah,tanggal_keluar,created_at,nomor_transaksi,products(nama_barang)', { count: 'exact' }).gte('tanggal_keluar', startMonth).lte('tanggal_keluar', endMonth),
    supabase.from('activity_logs').select('*, profiles(nama_lengkap,email)').order('created_at', { ascending: false }).limit(8)
  ]);

  if (productsRes.error) errors.push(`Produk: ${productsRes.error}`);
  if (categoriesRes.error) errors.push(`Kategori: ${handleSupabaseError(categoriesRes.error, 'getDashboardData.categories')}`);
  if (suppliersRes.error) errors.push(`Supplier: ${handleSupabaseError(suppliersRes.error, 'getDashboardData.suppliers')}`);
  if (customersRes.error) errors.push(`Customer: ${handleSupabaseError(customersRes.error, 'getDashboardData.customers')}`);
  if (stockInRes.error) errors.push(`Barang masuk: ${handleSupabaseError(stockInRes.error, 'getDashboardData.stock_in')}`);
  if (stockOutRes.error) errors.push(`Barang keluar: ${handleSupabaseError(stockOutRes.error, 'getDashboardData.stock_out')}`);
  if (activitiesRes.error) errors.push(`Aktivitas: ${handleSupabaseError(activitiesRes.error, 'getDashboardData.activity_logs')}`);

  const products = productsRes.data as ProductWithRelations[];
  const totalStock = products.reduce((sum, product) => sum + product.stok, 0);
  const lowStock = products.filter((product) => product.status === 'stok_menipis');
  const outOfStock = products.filter((product) => product.status === 'habis');

  const months = Array.from({ length: 6 }).map((_, index) => subMonths(now, 5 - index));
  const chartStart = format(startOfMonth(months[0]), 'yyyy-MM-dd');
  const chartEnd = format(endOfMonth(months[months.length - 1]), 'yyyy-MM-dd');
  const [allInsRes, allOutsRes] = await Promise.all([
    supabase.from('stock_in').select('jumlah,tanggal_masuk').gte('tanggal_masuk', chartStart).lte('tanggal_masuk', chartEnd),
    supabase.from('stock_out').select('jumlah,tanggal_keluar').gte('tanggal_keluar', chartStart).lte('tanggal_keluar', chartEnd)
  ]);

  if (allInsRes.error) errors.push(`Grafik barang masuk: ${handleSupabaseError(allInsRes.error, 'getDashboardData.chart_stock_in')}`);
  if (allOutsRes.error) errors.push(`Grafik barang keluar: ${handleSupabaseError(allOutsRes.error, 'getDashboardData.chart_stock_out')}`);

  const chartIns = (allInsRes.error ? [] : allInsRes.data ?? []) as StockInPoint[];
  const chartOuts = (allOutsRes.error ? [] : allOutsRes.data ?? []) as StockOutPoint[];
  const monthIns = (stockInRes.error ? [] : stockInRes.data ?? []) as StockInPoint[];
  const monthOuts = (stockOutRes.error ? [] : stockOutRes.data ?? []) as StockOutPoint[];

  const flowChart = months.map((date) => {
    const key = monthKey(date);
    const masuk = chartIns.filter((item) => monthKey(item.tanggal_masuk) === key).reduce((sum, item) => sum + item.jumlah, 0);
    const keluar = chartOuts.filter((item) => monthKey(item.tanggal_keluar) === key).reduce((sum, item) => sum + item.jumlah, 0);
    return { bulan: key, masuk, keluar };
  });

  const categoryChart = products.reduce<Record<string, number>>((acc, product) => {
    const label = product.categories?.nama_kategori ?? 'Tanpa Kategori';
    acc[label] = (acc[label] ?? 0) + product.stok;
    return acc;
  }, {});

  const statusChart = [
    { name: 'Tersedia', value: products.filter((product) => product.status === 'tersedia').length },
    { name: 'Stok Menipis', value: lowStock.length },
    { name: 'Habis', value: outOfStock.length }
  ];

  return {
    stats: {
      totalProducts: products.length,
      totalCategories: categoriesRes.error ? 0 : categoriesRes.count ?? 0,
      totalSuppliers: suppliersRes.error ? 0 : suppliersRes.count ?? 0,
      totalCustomers: customersRes.error ? 0 : customersRes.count ?? 0,
      totalStock,
      lowStock: lowStock.length,
      outOfStock: outOfStock.length,
      stockInThisMonth: monthIns.reduce((sum, item) => sum + item.jumlah, 0),
      stockOutThisMonth: monthOuts.reduce((sum, item) => sum + item.jumlah, 0)
    },
    errors,
    flowChart,
    categoryChart: Object.entries(categoryChart).map(([name, value]) => ({ name, value })),
    statusChart,
    latestActivities: (activitiesRes.error ? [] : activitiesRes.data ?? []) as ActivityLog[],
    criticalProducts: [...lowStock, ...outOfStock].slice(0, 8),
    recentTransactions: [
      ...monthIns.map((item) => ({ ...item, type: 'Masuk', tanggal: item.tanggal_masuk })),
      ...monthOuts.map((item) => ({ ...item, type: 'Keluar', tanggal: item.tanggal_keluar }))
    ]
      .sort((a, b) => new Date(b.created_at ?? b.tanggal).getTime() - new Date(a.created_at ?? a.tanggal).getTime())
      .slice(0, 8)
  };
}
