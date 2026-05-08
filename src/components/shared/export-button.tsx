'use client';

import { ExportButtons } from '@/components/shared/export-buttons';

export function ExportButton({ data, filename, title }: { data: Record<string, string | number | null | undefined>[]; filename: string; title: string }) {
  return <ExportButtons data={data} filename={filename} title={title} />;
}
