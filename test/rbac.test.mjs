import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, ROLES_CONFIG } from '../src/context/roleConstants.js';

describe('Pruebas de Control de Acceso Basado en Roles (RBAC) de Gymflow', () => {
  test('Prueba 1: Verificación de roles soportados (ADMIN, STAFF, MEMBER)', () => {
    assert.ok(ROLES.ADMIN, 'Rol ADMIN debe existir');
    assert.ok(ROLES.STAFF, 'Rol STAFF debe existir');
    assert.ok(ROLES.MEMBER, 'Rol MEMBER debe existir');
    assert.equal(Object.keys(ROLES).length, 3);
  });

  test('Prueba 2: El Rol ADMIN debe contener métricas financieras y terminales ZKTeco', () => {
    const adminConfig = ROLES_CONFIG[ROLES.ADMIN];
    assert.ok(adminConfig);
    const navIds = adminConfig.navItems.map(item => item.id);
    assert.ok(navIds.includes('panel'), 'ADMIN debe tener Panel Principal');
    assert.ok(navIds.includes('suscripciones'), 'ADMIN debe tener Suscripciones');
    assert.ok(navIds.includes('ventas'), 'ADMIN debe tener Ventas');
    assert.ok(navIds.includes('terminales'), 'ADMIN debe tener Terminales Edge');
    assert.ok(navIds.includes('instructores'), 'ADMIN debe tener Instructores');
  });

  test('Prueba 3: El Rol STAFF debe ocultar finanzas y priorizar accesos, enrolamiento y pulso relé', () => {
    const staffConfig = ROLES_CONFIG[ROLES.STAFF];
    assert.ok(staffConfig);
    const navIds = staffConfig.navItems.map(item => item.id);
    
    // Debe tener accesos operativos
    assert.ok(navIds.includes('acceso'), 'STAFF debe tener Control de Acceso en Vivo');
    assert.ok(navIds.includes('enrolamiento'), 'STAFF debe tener Enrolamiento Biométrico');
    assert.ok(navIds.includes('caja'), 'STAFF debe tener Cobro en Caja');
    assert.ok(navIds.includes('rele'), 'STAFF debe tener Pulso Relé');

    // Debe ocultar finanzas sensibles
    assert.ok(!navIds.includes('ventas'), 'STAFF NO debe tener acceso a Ventas & Flujo Financiero');
    assert.ok(!navIds.includes('suscripciones'), 'STAFF NO debe tener acceso a Suscripciones');
    assert.ok(!navIds.includes('personal'), 'STAFF NO debe tener configuración de personal');
  });

  test('Prueba 4: El Rol MEMBER debe ser 100% personal y ocultar hardware y aforo administrativo', () => {
    const memberConfig = ROLES_CONFIG[ROLES.MEMBER];
    assert.ok(memberConfig);
    const navIds = memberConfig.navItems.map(item => item.id);

    // Debe incluir experiencias de socio
    assert.ok(navIds.includes('pase'), 'MEMBER debe tener Pase Digital QR');
    assert.ok(navIds.includes('reloj'), 'MEMBER debe tener Reloj de Entrenamiento');
    assert.ok(navIds.includes('coach'), 'MEMBER debe tener Gemini AI Coach');
    assert.ok(navIds.includes('progreso'), 'MEMBER debe tener Mi Progreso');

    // NO debe incluir hardware ni administración
    assert.ok(!navIds.includes('panel'), 'MEMBER NO debe ver panel administrativo');
    assert.ok(!navIds.includes('terminales'), 'MEMBER NO debe ver configuración ZKTeco');
    assert.ok(!navIds.includes('caja'), 'MEMBER NO debe ver caja');
  });
});
