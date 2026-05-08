import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  VALID_ROLES,
  canAccessMenu,
  canManageData,
  canViewReports,
  isValidRole
} from '../src/lib/permissions/roles';

describe('role permissions', () => {
  it('recognizes only GudangPro valid roles', () => {
    assert.deepEqual(VALID_ROLES, ['super_admin', 'admin_gudang', 'staff_gudang', 'viewer']);
    assert.equal(isValidRole('super_admin'), true);
    assert.equal(isValidRole('admin_gudang'), true);
    assert.equal(isValidRole('staff_gudang'), true);
    assert.equal(isValidRole('viewer'), true);
    assert.equal(isValidRole('manager'), false);
    assert.equal(isValidRole(undefined), false);
  });

  it('allows only super_admin and admin_gudang to manage master data', () => {
    assert.equal(canManageData('super_admin'), true);
    assert.equal(canManageData('admin_gudang'), true);
    assert.equal(canManageData('staff_gudang'), false);
    assert.equal(canManageData('viewer'), false);
  });

  it('allows all valid roles to view reports', () => {
    for (const role of VALID_ROLES) {
      assert.equal(canViewReports(role), true);
    }
    assert.equal(canViewReports('manager'), false);
  });

  it('matches dashboard menu access by role', () => {
    assert.equal(canAccessMenu('viewer', '/dashboard'), true);
    assert.equal(canAccessMenu('viewer', '/dashboard/barang'), true);
    assert.equal(canAccessMenu('viewer', '/dashboard/laporan/stok'), true);
    assert.equal(canAccessMenu('viewer', '/dashboard/barang-masuk'), false);
    assert.equal(canAccessMenu('staff_gudang', '/dashboard/barang-masuk'), true);
    assert.equal(canAccessMenu('staff_gudang', '/dashboard/kategori'), false);
    assert.equal(canAccessMenu('admin_gudang', '/dashboard/kategori'), true);
    assert.equal(canAccessMenu('super_admin', '/dashboard/users'), true);
  });
});
