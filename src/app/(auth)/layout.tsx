import { Boxes } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-slate-50 dark:bg-slate-950 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 shadow-soft backdrop-blur">
            <Boxes className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">GudangPro</h1>
            <p className="text-sm text-blue-100">Smart Warehouse Management System</p>
          </div>
        </div>

        <div className="max-w-xl space-y-6">
          <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur">Modern SaaS Warehouse Dashboard</div>
          <h2 className="text-5xl font-bold leading-tight tracking-tight">Kelola stok, transaksi, dan laporan gudang dalam satu platform.</h2>
          <p className="text-lg text-blue-100">Dashboard responsif dengan role-based access control, audit log, validasi stok otomatis, laporan export, dan Supabase realtime-ready backend.</p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm text-blue-100">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <p className="text-2xl font-bold text-white">99%</p>
            <p>Akurat stok</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <p className="text-2xl font-bold text-white">RBAC</p>
            <p>Role aman</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <p className="text-2xl font-bold text-white">PDF</p>
            <p>Export laporan</p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
