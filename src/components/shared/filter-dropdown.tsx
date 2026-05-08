'use client';

import { Select } from '@/components/ui/select';

export function FilterDropdown({ value, onChange, options, placeholder = 'Filter' }: { value: string; onChange: (value: string) => void; options: { label: string; value: string }[]; placeholder?: string }) {
  return <Select aria-label={placeholder} title={placeholder} value={value} onChange={(event) => onChange(event.target.value)}><option value="">{placeholder}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Select>;
}
