import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, ROLES_CONFIG, normalizeRole } from '../src/context/roleConstants.js';

describe('Pruebas de Control de Acceso Basado en Roles (RBAC) Unificado', () => {
  test('Solo existen exactamente los 3 roles oficiales: superadmin, staff y member', () => {
    assert.deepEqual(Object.values(ROLES).sort(), ['member', 'staff', 'superadmin']);
    assert.equal(normalizeRole('superadmin'), 'superadmin');
    assert.equal(normalizeRole('staff'), 'staff');
    assert.equal(normalizeRole('member'), 'member');
    assert.equal(normalizeRole('user'), 'member');
    assert.equal(normalizeRole('admin'), 'member');
    assert.equal(normalizeRole(undefined), 'member');
  });

  test('El rol member usa navegación inferior móvil y jamás expone rutas de gestión', () => {
    const memberConfig = ROLES_CONFIG[ROLES.MEMBER];
    assert.equal(memberConfig.layout, 'bottom_nav');
    assert.equal(memberConfig.defaultView, 'pase');

    const navIds = memberConfig.navItems.map((i) => i.id);
    assert.deepEqual(navIds, ['pase', 'reloj', 'coach', 'progreso', 'perfil']);
    assert.ok(!navIds.includes('panel'));
    assert.ok(!navIds.includes('pagos'));
    assert.ok(!navIds.includes('terminales'));
    assert.ok(!navIds.includes('miembros'));
  });

  test('El rol staff usa sidebar operativo sin MRR global, pagos globales ni terminales', () => {
    const staffConfig = ROLES_CONFIG[ROLES.STAFF];
    assert.equal(staffConfig.layout, 'sidebar');
    assert.equal(staffConfig.defaultView, 'accesos');

    const navIds = staffConfig.navItems.map((i) => i.id);
    assert.ok(navIds.includes('accesos'));
    assert.ok(navIds.includes('miembros'));
    assert.ok(navIds.includes('caja'));
    assert.ok(!navIds.includes('panel'));
    assert.ok(!navIds.includes('pagos'));
    assert.ok(!navIds.includes('terminales'));
    assert.ok(!navIds.includes('personal'));
    assert.ok(!navIds.includes('asistente'));
  });

  test('El rol superadmin tiene acceso completo a su sede y asistente Gemini Admin', () => {
    const adminConfig = ROLES_CONFIG[ROLES.SUPERADMIN];
    assert.equal(adminConfig.layout, 'sidebar');
    assert.equal(adminConfig.defaultView, 'panel');

    const navIds = adminConfig.navItems.map((i) => i.id);
    assert.ok(navIds.includes('panel'));
    assert.ok(navIds.includes('miembros'));
    assert.ok(navIds.includes('planes'));
    assert.ok(navIds.includes('pagos'));
    assert.ok(navIds.includes('accesos'));
    assert.ok(navIds.includes('terminales'));
    assert.ok(navIds.includes('personal'));
    assert.ok(navIds.includes('asistente'));
  });
});
