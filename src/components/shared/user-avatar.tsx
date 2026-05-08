import Image from 'next/image';
import { getInitials } from '@/lib/utils';

export function UserAvatar({ name, avatarUrl, size = 40 }: { name?: string | null; avatarUrl?: string | null; size?: number }) {
  if (avatarUrl) {
    return <Image src={avatarUrl} alt={name ?? 'User'} width={size} height={size} className="rounded-full object-cover" />;
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white"
      style={{ width: size, height: size }}
    >
      {getInitials(name)}
    </div>
  );
}
