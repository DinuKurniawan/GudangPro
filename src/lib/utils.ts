import { type ClassValue, clsx } from 'clsx';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { twMerge } from 'tailwind-merge';
import type { ProductStatus } from '@/types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatNumber(value: number | string | null | undefined) {
  return new Intl.NumberFormat('id-ID').format(Number(value ?? 0));
}

export function formatDate(value: string | Date | null | undefined, pattern = 'dd MMM yyyy') {
  if (!value) return '-';
  return format(new Date(value), pattern, { locale: localeId });
}

export function sanitizeInput(value: unknown) {
  if (typeof value !== 'string') return value;
  return value.replace(/[<>]/g, '').trim();
}

export function emptyToNull(value?: string | null) {
  const sanitized = sanitizeInput(value ?? '') as string;
  return sanitized.length ? sanitized : null;
}

export function calculateProductStatus(stok: number, stokMinimum: number): ProductStatus {
  if (stok <= 0) return 'habis';
  if (stok <= stokMinimum) return 'stok_menipis';
  return 'tersedia';
}

export function generateCode(prefix: string) {
  const now = new Date();
  const stamp = format(now, 'yyyyMMddHHmmss');
  const random = Math.floor(Math.random() * 900 + 100);
  return `${prefix}-${stamp}-${random}`;
}

export function getInitials(name?: string | null) {
  if (!name) return 'GP';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

export function toDateInput(value?: string | Date | null) {
  if (!value) return format(new Date(), 'yyyy-MM-dd');
  return format(new Date(value), 'yyyy-MM-dd');
}

export function monthKey(date: string | Date) {
  return format(new Date(date), 'MMM yyyy', { locale: localeId });
}
