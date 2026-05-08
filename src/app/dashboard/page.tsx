import Link from 'next/link';
import { Boxes, ContactRound, PackageMinus, PackagePlus, Tags, Truck, Warehouse, AlertTriangle } from 'lucide-react';
import { CategoryBarChart, StatusPieChart, StockFlowChart } from '@/components/charts/dashboard-charts';
import { StatCard } from '@/components/dashboard/stat-card';
import { EmptyState } from '@/components/shared/empty-state';
import { StockBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ROLE_LABELS } from '@/lib/constants/roles';
import { canCreateTransactions } from '@/lib/permissions/roles';
import { formatDate, formatNumber } from '@/lib/utils';
import { getDashboardData } from '@/services/dashboard';
import { requireAuth } from '@/services/auth';

export default async function DashboardPage() {
  const profile = await requireAuth();
  const canCreateTransaction = canCreateTransactions(profile.role);
  let data: Awaited<ReturnType<typeof getDashboardData>>;

  try {
    data = await getDashboardData();
  } catch (error) {
    console.error('[DashboardPage] Failed to load dashboard data:', error);
    data = {
      stats: {
        totalProducts: 0,
        totalCategories: 0,
        totalSuppliers: 0,
        totalCustomers: 0,
        totalStock: 0,
        lowStock: 0,
        outOfStock: 0,
        stockInThisMonth: 0,
        stockOutThisMonth: 0
      },
      errors: ['Dashboard gagal memuat data dari Supabase. Pastikan migration database sudah dijalankan.'],
      flowChart: [],
      categoryChart: [],
      statusChart: [
        { name: 'Tersedia', value: 0 },
        { name: 'Stok Menipis', value: 0 },
        { name: 'Habis', value: 0 }
      ],
      latestActivities: [],
      criticalProducts: [],
      recentTransactions: []
    };
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-950 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-blue-100">Selamat datang, {profile.nama_lengkap ?? profile.email}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">GudangPro Dashboard</h1>
            <p className="mt-2 text-sm text-blue-100">Role: {ROLE_LABELS[profile.role]} • Smart Warehouse Management System</p>
          </div>
          {canCreateTransaction ? (
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href="/dashboard/barang-masuk/create">Tambah Barang Masuk</Link>
              </Button>
              <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link href="/dashboard/barang-keluar/create">Tambah Barang Keluar</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {data.errors.length ? (
        <Card className="border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
          <CardContent className="flex gap-3 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" />
            <div>
              <p className="font-semibold">Sebagian data dashboard gagal dimuat.</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {data.errors.map((message) => <li key={message}>{message}</li>)}
              </ul>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Barang" value={data.stats.totalProducts} icon={Boxes} description={`${data.stats.totalCategories} kategori`} />
        <StatCard title="Total Stok" value={data.stats.totalStock} icon={Warehouse} description="Unit tersedia di gudang" />
        <StatCard title="Barang Masuk Bulan Ini" value={data.stats.stockInThisMonth} icon={PackagePlus} />
        <StatCard title="Barang Keluar Bulan Ini" value={data.stats.stockOutThisMonth} icon={PackageMinus} />
        <StatCard title="Total Supplier" value={data.stats.totalSuppliers} icon={Truck} />
        <StatCard title="Total Customer" value={data.stats.totalCustomers} icon={ContactRound} />
        <StatCard title="Stok Menipis" value={data.stats.lowStock} icon={AlertTriangle} />
        <StatCard title="Barang Habis" value={data.stats.outOfStock} icon={Tags} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <StockFlowChart data={data.flowChart} />
        <CategoryBarChart data={data.categoryChart} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <StatusPieChart data={data.statusChart} />
        <Card>
          <CardHeader><CardTitle>Barang Stok Kritis</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Barang</TableHead><TableHead>Stok</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.criticalProducts.length ? (
                  data.criticalProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell><Link className="font-medium text-blue-600 hover:underline" href={`/dashboard/barang/${product.id}`}>{product.nama_barang}</Link></TableCell>
                      <TableCell>{formatNumber(product.stok)} {product.satuan}</TableCell>
                      <TableCell><StockBadge status={product.status} /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3}><EmptyState title="Tidak ada stok kritis" description="Barang stok menipis atau habis akan muncul di sini." /></TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Transaksi Terbaru Bulan Ini</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Nomor</TableHead><TableHead>Tipe</TableHead><TableHead>Jumlah</TableHead><TableHead>Tanggal</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.recentTransactions.length ? (
                  data.recentTransactions.map((item) => <TableRow key={`${item.type}-${item.id}`}><TableCell>{item.nomor_transaksi}</TableCell><TableCell>{item.type}</TableCell><TableCell>{formatNumber(item.jumlah)}</TableCell><TableCell>{formatDate(item.tanggal)}</TableCell></TableRow>)
                ) : (
                  <TableRow>
                    <TableCell colSpan={4}><EmptyState title="Belum ada transaksi" description="Transaksi bulan ini akan tampil setelah barang masuk atau keluar dicatat." /></TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Aktivitas Pengguna</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {data.latestActivities.length ? (
              data.latestActivities.map((log) => <div key={log.id} className="rounded-2xl border p-4"><p className="font-medium">{log.aktivitas}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(log.created_at, 'dd MMM yyyy HH:mm')}</p></div>)
            ) : (
              <EmptyState title="Belum ada aktivitas" description="Log aktivitas pengguna akan tampil setelah ada perubahan data." />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
