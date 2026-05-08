import {
  BarChart3,
  Boxes,
  ClipboardCheck,
  ContactRound,
  FileBarChart,
  LayoutDashboard,
  PackageCheck,
  PackageMinus,
  PackagePlus,
  Settings,
  Tags,
  Truck,
  Users
} from 'lucide-react';
import type { UserRole } from '@/types/database';

export type NavItem = {
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles?: UserRole[];
  children?: { title: string; href: string; roles?: UserRole[] }[];
};

export const NAV_ITEMS: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Data Barang', href: '/dashboard/barang', icon: Boxes },
  { title: 'Kategori', href: '/dashboard/kategori', icon: Tags, roles: ['super_admin', 'admin_gudang'] },
  { title: 'Supplier', href: '/dashboard/supplier', icon: Truck, roles: ['super_admin', 'admin_gudang'] },
  { title: 'Customer', href: '/dashboard/customer', icon: ContactRound, roles: ['super_admin', 'admin_gudang'] },
  { title: 'Barang Masuk', href: '/dashboard/barang-masuk', icon: PackagePlus, roles: ['super_admin', 'admin_gudang', 'staff_gudang'] },
  { title: 'Barang Keluar', href: '/dashboard/barang-keluar', icon: PackageMinus, roles: ['super_admin', 'admin_gudang', 'staff_gudang'] },
  { title: 'Stock Opname', href: '/dashboard/stock-opname', icon: ClipboardCheck, roles: ['super_admin', 'admin_gudang', 'staff_gudang'] },
  {
    title: 'Laporan',
    href: '/dashboard/laporan/stok',
    icon: FileBarChart,
    children: [
      { title: 'Stok Barang', href: '/dashboard/laporan/stok' },
      { title: 'Barang Masuk', href: '/dashboard/laporan/barang-masuk' },
      { title: 'Barang Keluar', href: '/dashboard/laporan/barang-keluar' },
      { title: 'Stok Menipis', href: '/dashboard/laporan/stok-menipis' }
    ]
  },
  { title: 'User Management', href: '/dashboard/users', icon: Users, roles: ['super_admin'] },
  { title: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['super_admin'] },
  { title: 'Analytics', href: '/dashboard', icon: BarChart3 }
];

export const QUICK_ACTIONS = [
  { title: 'Tambah Barang Masuk', href: '/dashboard/barang-masuk/create', icon: PackagePlus },
  { title: 'Tambah Barang Keluar', href: '/dashboard/barang-keluar/create', icon: PackageMinus },
  { title: 'Tambah Produk', href: '/dashboard/barang/create', icon: PackageCheck }
];
