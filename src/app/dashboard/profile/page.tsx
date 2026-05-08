import { UserRound } from 'lucide-react';
import { PasswordForm, ProfileForm } from '@/components/forms/settings-forms';
import { PageHeader } from '@/components/shared/page-header';
import { RoleBadge, StatusBadge } from '@/components/shared/status-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Card, CardContent } from '@/components/ui/card';
import { requireAuth } from '@/services/auth';

export default async function ProfilePage() {
  const profile = await requireAuth();
  return <div className="space-y-6"><PageHeader title="Profile" description="Kelola informasi profil dan password Anda." icon={UserRound} /><Card><CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"><UserAvatar name={profile.nama_lengkap} avatarUrl={profile.avatar_url} size={72} /><div><h2 className="text-xl font-bold">{profile.nama_lengkap ?? profile.email}</h2><p className="text-sm text-muted-foreground">{profile.email}</p><div className="mt-3 flex gap-2"><RoleBadge role={profile.role} /><StatusBadge status={profile.status} /></div></div></CardContent></Card><div className="grid gap-6 xl:grid-cols-2"><ProfileForm profile={profile} /><PasswordForm /></div></div>;
}
