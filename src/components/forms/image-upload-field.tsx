'use client';

import { ImagePlus, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

export function ImageUploadField({ value, onChange }: { value?: string; onChange: (url: string) => void }) {
  const [loading, setLoading] = useState(false);

  async function upload(file: File) {
    setLoading(true);
    const supabase = createClient();
    const ext = file.name.split('.').pop();
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: false });
    if (error) {
      toast.error('Upload gagal', { description: error.message });
      setLoading(false);
      return;
    }
    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    onChange(data.publicUrl);
    toast.success('Gambar berhasil diupload');
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative h-40 w-full overflow-hidden rounded-2xl border bg-slate-100">
          <Image src={value} alt="Preview produk" fill className="object-cover" />
        </div>
      ) : null}
      <div className="flex gap-2">
        <Input value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder="URL gambar produk" />
        <Button type="button" variant="outline" disabled={loading} className="relative overflow-hidden">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          Upload
          <input
            type="file"
            accept="image/*"
            aria-label="Upload gambar produk"
            title="Upload gambar produk"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </Button>
      </div>
    </div>
  );
}
