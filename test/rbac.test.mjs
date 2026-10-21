import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, ROLES_CONFIG, USER_NAV_ITEMS } from '../src/context/roleConstants.js';

describe('Pruebas de Control de Acceso Basado en Roles (RBAC) de Gymflow', () => {
  test('Prueba 1: Verificación de rol principal "Perfil de usuario" (USER)', () => {
    assert.ok(ROLES.USER, 'Rol USER debe existir');
    const userConfig = ROLES_CONFIG[ROLES.USER];
    assert.ok(userConfig);
    assert.equal(userConfig.name, 'Perfil de usuario');
    assert.equal(userConfig.defaultView, 'pase');
  });

  test('Prueba 2: El Perfil de Usuario debe contener todos los módulos requeridos', () => {
    const navIds = USER_NAV_ITEMS.map(item => item.id);
    assert.ok(navIds.includes('pase'), 'Debe incluir Pase Digital QR');
    assert.ok(navIds.includes('reloj'), 'Debe incluir Cronómetro & Reloj');
    assert.ok(navIds.includes('coach'), 'Debe incluir Gemini AI Coach & Nutrición');
    assert.ok(navIds.includes('progreso'), 'Debe incluir Mi Progreso');
    assert.ok(navIds.includes('perfil'), 'Debe incluir Datos del Usuario & Suscripción');

    // Debe ocultar administración y torniquetes de mostrador
    assert.ok(!navIds.includes('panel'), 'NO debe incluir panel administrativo');
    assert.ok(!navIds.includes('ventas'), 'NO debe incluir ventas ni MRR');
    assert.ok(!navIds.includes('terminales'), 'NO debe incluir configuración de torniquetes');
    assert.ok(!navIds.includes('caja'), 'NO debe incluir caja');
  });

  test('Prueba 3: El Rol ADMIN debe estar aislado para dirección', () => {
    const adminConfig = ROLES_CONFIG[ROLES.ADMIN];
    assert.ok(adminConfig);
    const navIds = adminConfig.navItems.map(item => item.id);
    assert.ok(navIds.includes('panel'), 'ADMIN debe tener Panel Principal');
    assert.ok(navIds.includes('suscripciones'), 'ADMIN debe tener Suscripciones');
    assert.ok(navIds.includes('ventas'), 'ADMIN debe tener Ventas');
    assert.ok(navIds.includes('terminales'), 'ADMIN debe tener Terminales Edge');
  });

  test('Prueba 4: El Rol STAFF debe estar aislado para recepción', () => {
    const staffConfig = ROLES_CONFIG[ROLES.STAFF];
    assert.ok(staffConfig);
    const navIds = staffConfig.navItems.map(item => item.id);
    assert.ok(navIds.includes('acceso'), 'STAFF debe tener Control de Acceso en Vivo');
    assert.ok(navIds.includes('enrolamiento'), 'STAFF debe tener Enrolamiento Biométrico');
    assert.ok(navIds.includes('caja'), 'STAFF debe tener Cobro en Caja');
    assert.ok(navIds.includes('rele'), 'STAFF debe tener Pulso Relé');
    assert.ok(!navIds.includes('ventas'), 'STAFF no debe ver ventas');
  });
});
