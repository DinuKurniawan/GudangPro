import { Users } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { RoleBadge, StatusBadge } from '@/components/shared/status-badge';
import { UserManagementForm } from '@/components/forms/settings-forms';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';
import { requireRole } from '@/services/auth';
import { getProfilesLegacy } from '@/services/queries';

export default async function UsersPage() {
  await requireRole(['super_admin']);
  const result = await getProfilesLegacy();
  const profiles = result.error ? [] : result.data;

  return (
    <>
      <PageHeader title="User Management" description="Khusus Super Admin: ubah role dan status aktif user." icon={Users} />
      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((profile) => (
                <TableRow key={profile.id}>
                  <TableCell className="font-medium">{profile.nama_lengkap ?? '-'}</TableCell>
                  <TableCell>{profile.email}</TableCell>
                  <TableCell><RoleBadge role={profile.role} /></TableCell>
                  <TableCell><StatusBadge status={profile.status} /></TableCell>
                  <TableCell>{formatDate(profile.created_at)}</TableCell>
                  <TableCell><UserManagementForm profile={profile} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
