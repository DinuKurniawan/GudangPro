import { Settings } from 'lucide-react';
import { AppSettingsForm } from '@/components/forms/settings-forms';
import { PageHeader } from '@/components/shared/page-header';
import { requireRole } from '@/services/auth';
import { getAppSettings } from '@/services/queries';

export default async function SettingsPage() { await requireRole(['super_admin']); const settings = await getAppSettings(); return <><PageHeader title="Settings" description="Pengaturan aplikasi, perusahaan, logo, alamat, dan kontak." icon={Settings} /><AppSettingsForm settings={settings} /></>; }
