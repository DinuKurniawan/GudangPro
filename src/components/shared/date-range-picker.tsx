'use client';

import { Input } from '@/components/ui/input';

export function DateRangePicker({ start, end, onChange }: { start?: string; end?: string; onChange: (value: { start?: string; end?: string }) => void }) {
  return <div className="flex flex-col gap-2 sm:flex-row"><Input type="date" value={start ?? ''} onChange={(event) => onChange({ start: event.target.value, end })} /><Input type="date" value={end ?? ''} onChange={(event) => onChange({ start, end: event.target.value })} /></div>;
}
