import { Buffer } from 'node:buffer';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { Database, ProfileStatus, UserRole } from '../src/types/database';

type AdminClient = SupabaseClient<Database>;
type UpdateUserPayload = Parameters<AdminClient['auth']['admin']['updateUserById']>[1];

type DefaultUser = {
  nama_lengkap: string;
  email: string;
  password: string;
  role: UserRole;
  status: ProfileStatus;
};

const DEFAULT_USERS: DefaultUser[] = [
  {
    nama_lengkap: 'Super Admin',
    email: 'superadmin@gudangpro.com',
    password: 'SuperAdmin123!',
    role: 'super_admin',
    status: 'active'
  },
  {
    nama_lengkap: 'Admin Gudang',
    email: 'admin@gudangpro.com',
    password: 'AdminGudang123!',
    role: 'admin_gudang',
    status: 'active'
  },
  {
    nama_lengkap: 'Staff Gudang',
    email: 'staff@gudangpro.com',
    password: 'StaffGudang123!',
    role: 'staff_gudang',
    status: 'active'
  },
  {
    nama_lengkap: 'Manager Viewer',
    email: 'viewer@gudangpro.com',
    password: 'Viewer123!',
    role: 'viewer',
    status: 'active'
  }
];

function loadEnvironment() {
  config({ path: resolve(process.cwd(), '.env.local') });
  config({ path: resolve(process.cwd(), '.env'), override: false });
}

function normalizeSupabaseUrl(value: string | undefined) {
  if (!value) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL belum diisi.');
  }

  const trimmed = value.trim().replace(/\/+$/, '');

  if (/\/rest\/v1$/i.test(trimmed)) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL tidak boleh berisi /rest/v1. Gunakan format https://PROJECT_REF.supabase.co'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid.');
  }

  if (!parsed.hostname.endsWith('.supabase.co')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL harus mengarah ke domain Supabase project, contoh https://PROJECT_REF.supabase.co');
  }

  return trimmed;
}

function decodeJwtPayload(token: string) {
  const [, payload] = token.split('.');
  if (!payload) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY bukan JWT yang valid.');
  }

  const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
  const json = Buffer.from(normalizedPayload, 'base64').toString('utf8');
  return JSON.parse(json) as { role?: string; iss?: string; ref?: string };
}

function validateServiceRoleKey(value: string | undefined) {
  if (!value) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belum diisi.');
  }

  const payload = decodeJwtPayload(value.trim());
  if (payload.role !== 'service_role') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY harus menggunakan key role service_role, bukan anon key.');
  }

  return value.trim();
}

function createAdminSupabaseClient() {
  loadEnvironment();

  const supabaseUrl = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = validateServiceRoleKey(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

async function findAuthUserByEmail(supabase: AdminClient, email: string) {
  const perPage = 100;
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`Gagal membaca daftar auth users: ${error.message}`);
    }

    const user = data.users.find((item) => item.email?.toLowerCase() === email.toLowerCase());
    if (user) return user;
    if (data.users.length < perPage) return null;

    page += 1;
  }
}

async function createOrUpdateAuthUser(supabase: AdminClient, defaultUser: DefaultUser) {
  const existingUser = await findAuthUserByEmail(supabase, defaultUser.email);
  const userMetadata = {
    nama_lengkap: defaultUser.nama_lengkap,
    role: defaultUser.role,
    status: defaultUser.status
  };

  if (existingUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(existingUser.id, {
      email: defaultUser.email,
      password: defaultUser.password,
      email_confirm: true,
      user_metadata: {
        ...(existingUser.user_metadata ?? {}),
        ...userMetadata
      }
    } as UpdateUserPayload);

    if (error) {
      throw new Error(`Gagal update auth user ${defaultUser.email}: ${error.message}`);
    }

    return { user: data.user, action: 'Updated' as const };
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: defaultUser.email,
    password: defaultUser.password,
    email_confirm: true,
    user_metadata: userMetadata
  });

  if (error) {
    throw new Error(`Gagal membuat auth user ${defaultUser.email}: ${error.message}`);
  }

  return { user: data.user, action: 'Created' as const };
}

async function upsertProfile(supabase: AdminClient, authUser: User, defaultUser: DefaultUser) {
  const { error } = await supabase.from('profiles').upsert(
    {
      id: authUser.id,
      nama_lengkap: defaultUser.nama_lengkap,
      email: defaultUser.email,
      role: defaultUser.role,
      avatar_url: null,
      status: defaultUser.status,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(`Gagal upsert profile ${defaultUser.email}: ${error.message}`);
  }
}

async function seedUser(supabase: AdminClient, defaultUser: DefaultUser) {
  const { user, action } = await createOrUpdateAuthUser(supabase, defaultUser);

  if (!user) {
    throw new Error(`Supabase tidak mengembalikan user untuk ${defaultUser.email}.`);
  }

  await upsertProfile(supabase, user, defaultUser);
  console.log(`${action} ${defaultUser.role}: ${defaultUser.email}`);
}

async function main() {
  const supabase = createAdminSupabaseClient();

  console.log('Seeding GudangPro default users...');
  for (const defaultUser of DEFAULT_USERS) {
    await seedUser(supabase, defaultUser);
  }
  console.log('Default users are ready.');
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to seed users: ${message}`);
  process.exit(1);
});
