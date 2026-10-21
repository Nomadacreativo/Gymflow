import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Configurar Mock de LocalStorage para entorno de prueba Node.js
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  clear() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
}

globalThis.localStorage = new LocalStorageMock();

// Importar authStore
const {
  registerLocalUser,
  loginLocalUser,
  loginGoogleDirect,
  getSavedSession,
  clearActiveSession,
  requestPasswordResetLocal,
  hashPassword
} = await import('../src/lib/authStore.js');

describe('Pruebas de Autenticación de Gymflow', () => {

  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  test('Prueba 1: Inicio de sesión con cuenta de Google', () => {
    const googleProfile = {
      email: 'inoxone.art@gmail.com',
      displayName: 'Inoxone Art',
      photoURL: 'https://api.dicebear.com/7.x/bottts/svg?seed=inoxone'
    };

    const res = loginGoogleDirect(googleProfile);
    assert.equal(res.error, null, 'No debe haber error en inicio de sesión con Google');
    assert.ok(res.user, 'El objeto usuario debe existir');
    assert.equal(res.user.email, 'inoxone.art@gmail.com');
    assert.equal(res.user.provider, 'google');
    assert.equal(res.user.displayName, 'Inoxone Art');

    // Verificar que la sesión activa se guardó en almacenamiento
    const session = getSavedSession();
    assert.ok(session, 'La sesión debe estar persistida');
    assert.equal(session.email, 'inoxone.art@gmail.com');
  });

  test('Prueba 2: Registro con nuevo Correo y Contraseña', () => {
    const newUser = {
      email: 'socio.nuevo@gymflow.io',
      password: 'MiPasswordSeguro123!',
      metadata: {
        nombre: 'Valeria',
        apellidos: 'Gómez'
      }
    };

    const registerRes = registerLocalUser(newUser.email, newUser.password, newUser.metadata);
    assert.equal(registerRes.error, null, 'El registro no debe arrojar error');
    assert.ok(registerRes.user, 'Debe retornar el usuario registrado');
    assert.equal(registerRes.user.email, 'socio.nuevo@gymflow.io');
    assert.equal(registerRes.user.displayName, 'Valeria Gómez');
    assert.equal(registerRes.user.provider, 'password');

    // Comprobar que no se puede registrar dos veces con el mismo correo
    const duplicateRes = registerLocalUser(newUser.email, newUser.password);
    assert.ok(duplicateRes.error, 'Debe dar error por correo duplicado');
    assert.match(duplicateRes.error.message, /Ya existe una cuenta/);
  });

  test('Prueba 3: Inicio de sesión con Correo y Contraseña válidos', () => {
    // Registrar primero usuario de prueba
    registerLocalUser('socio@gymflow.io', 'Password123!', { nombre: 'Carlos', apellidos: 'Silva' });

    const loginRes = loginLocalUser('socio@gymflow.io', 'Password123!');
    assert.equal(loginRes.error, null, 'Inicio de sesión con credenciales válidas debe tener éxito');
    assert.ok(loginRes.user, 'Debe retornar el usuario');
    assert.equal(loginRes.user.email, 'socio@gymflow.io');
    assert.equal(loginRes.user.displayName, 'Carlos Silva');

    // Verificar persistencia de sesión
    const saved = getSavedSession();
    assert.ok(saved);
    assert.equal(saved.email, 'socio@gymflow.io');
  });

  test('Prueba 4: Rechazo con Contraseña Incorrecta', () => {
    registerLocalUser('socio@gymflow.io', 'Password123!');
    const failedRes = loginLocalUser('socio@gymflow.io', 'PasswordErroneo!');
    assert.equal(failedRes.user, null, 'No debe retornar usuario con contraseña errónea');
    assert.ok(failedRes.error, 'Debe retornar error');
    assert.match(failedRes.error.message, /Contraseña incorrecta/);
  });

  test('Prueba 5: Rechazo de Usuario Inexistente', () => {
    const notFoundRes = loginLocalUser('noexiste@gymflow.io', 'Password123!');
    assert.equal(notFoundRes.user, null);
    assert.ok(notFoundRes.error);
    assert.match(notFoundRes.error.message, /No existe ninguna cuenta/);
  });

  test('Prueba 6: Cerrar Sesión y Limpieza de Almacenamiento', () => {
    registerLocalUser('admin@gymflow.io', 'Admin123!');
    loginLocalUser('admin@gymflow.io', 'Admin123!');
    assert.ok(getSavedSession(), 'Debe haber sesión antes de cerrar sesión');

    clearActiveSession();
    assert.equal(getSavedSession(), null, 'La sesión guardada debe estar eliminada tras cerrar sesión');
  });

  test('Prueba 7: Solicitud de Restablecimiento de Contraseña', () => {
    registerLocalUser('socio@gymflow.io', 'Password123!');
    const validReset = requestPasswordResetLocal('socio@gymflow.io');
    assert.equal(validReset.error, null);
    assert.equal(validReset.success, true);

    const invalidReset = requestPasswordResetLocal('desconocido@gymflow.io');
    assert.ok(invalidReset.error);
    assert.match(invalidReset.error.message, /No existe ninguna cuenta/);
  });
});
