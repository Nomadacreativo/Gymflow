# Plan de Auditoría, Remediación y Reestructuración: Pantalla de Acceso & Perfil de Usuario en Gymflow

Auditoría integral, saneamiento de vulnerabilidades y datos de prueba, sustitución de la pantalla principal por un flujo de autenticación seguro (Inicio de Sesión y Registro con pestañas) y transformación de la experiencia hacia un **Perfil de Usuario** unificado con módulos personales completos, aislando de forma estricta las secciones administrativas.

---

### Decisiones Críticas y Preferencias Confirmadas

> [!IMPORTANT]
> A continuación se detallan las decisiones confirmadas a través del proceso de aclaración:
> 
> - **Pantalla Inicial para Usuarios no Autenticados:** Se implementará una vista de acceso dedicada y limpia con pestañas para **Iniciar Sesión** y **Registrarse**, soportando Google Sign-In y correo electrónico con contraseña. No se expondrá ningún panel de métricas ni submenús antes de autenticar.
> - **Política de Administración y Staff:** Ocultamiento total de la interfaz pública. El menú de administración y la telemetría operativa solo serán accesibles para perfiles con rol administrativo verificado (como `inoxone.art@gmail.com` o directores autorizados), eliminando el selector demo público para visitantes.
> - **Estructura del "Perfil de Usuario":** Barra de navegación superior moderna con módulos integrados, permitiendo alternar de forma intuitiva entre:
>   1. **Pase Digital QR** (Credencial dinámica cada 45s, TOTP y simulación).
>   2. **Reloj de Entrenamiento & Cronómetro** (Series, descansos HIIT y cronómetro de sesión).
>   3. **Gemini AI Coach, Plan Nutricional & Rutina Sugerida** (Cálculo calórico/macros y periodización RIR).
>   4. **Mi Progreso** (Historial de asistencias, marcas personales PRs y rachas).
>   5. **Datos del Usuario & Suscripción** (Información de cuenta, estado de membresía y vigencia).

---

### 1. Descripción General & Concepto Central

* **Propósito:** Transformar Gymflow en una aplicación lista para producción donde los usuarios y socios puedan registrarse con credenciales reales, iniciar sesión de forma segura y acceder a su centro de control personal atlético (**Perfil de Usuario**), sin exponer datos sensibles, telemetría de red local ZKTeco ni finanzas del club al público general.
* **Público Objetivo:** Atletas y socios del gimnasio que acceden desde navegadores de escritorio, móviles o el visor de Google AI Studio, requiriendo un pase de torniquete confiable, temporizadores de entrenamiento y planes nutricionales con IA.
* **Valor Clave:** Privacidad absoluta, arquitectura de roles (RBAC) con protección en la raíz, eliminación de credenciales de prueba expuestas en código cliente y una visualización fluida y responsiva.

---

### 2. Experiencia de Usuario & Diseño Visual

* **Flujo de Usuario:**
  1. **Usuario no autenticado (Cero-Acceso):**
     * Accede a la URL y visualiza una pantalla estilizada *Kinetic Noir* con el logotipo de Gymflow, pestañas de **Iniciar Sesión** y **Registrarse**, botón de Google y campos validados.
     * Si no tiene cuenta, se registra en la pestaña contigua; tras el registro exitoso o inicio de sesión, el sistema establece la sesión y lo redirige automáticamente a su **Perfil de Usuario**.
  2. **Usuario Autenticado (Perfil de Usuario):**
     * Header superior con información del atleta, botón de cierre de sesión, selector de módulos y CTA Ghost para descargar la APK Android.
     * Módulos interactivos organizados en la barra superior:
       * **Credencial & Pase:** Código QR dinámico con token rotativo cada 45s, TOTP y simulación en torniquetes SpeedGate.
       * **Reloj & Cronómetro:** Temporizador de series, descansos hipertróficos y cronómetro de entrenamiento.
       * **Entrenador IA & Nutrición:** Gemini AI Coach con cálculo de macronutrientes, balance hídrico y periodización semanal de ejercicios.
       * **Evolución & Progreso:** Registro de asistencias, rachas consecutivas y mejores marcas (PRs).
       * **Mi Cuenta & Membresía:** Ficha del socio, datos de contacto, plan activo y vigencia.
* **Identidad Visual & Tokens (Kinetic Noir / Cyber-Fitness):**
  * Fondo base (`--bg-canvas`): `#0D0221` / `#140039`
  * Superficies y Tarjetas (`--bg-surface-1`): `#180736`
  * Contenedores e Inputs (`--bg-surface-2`): `#240E4B`
  * Acento de Energía Primario: `#CCFF00` (Verde Volt - máximo 1 botón sólido por vista).
  * Acento Secundario: `#00E5FF` (Cyan neón para telemetría personal y datos).
  * Tipografías: `Audiowide` para títulos y números; `Lexend` para el cuerpo; `JetBrains Mono` para TOTP, relojes y tokens.
* **Corrección del Renderizador en Google AI Studio:**
  * Configuración limpia de contenedores con `min-h-screen`, eliminación de cualquier desbordamiento `overflow-x-hidden` conflictivo y aseguramiento de fallback inmediato cuando los contextos de autenticación están evaluando el estado inicial para evitar pantallas en blanco.

---

### 3. Decisiones de Producto & Mitigación de Vulnerabilidades

1. **Remoción de Credenciales de Prueba & Cuentas Hardcodeadas:**
   * *Acción:* Limpiar `DEFAULT_TEST_ACCOUNTS` en `authStore.js` que exponían credenciales demo en texto plano o hashes fijos en el frontend.
   * *Razón:* Seguridad y preparación para producción; la aplicación ahora almacena de forma aislada y segura únicamente a los usuarios reales registrados mediante el formulario o Google Auth.
2. **Protección Estricta de las Secciones Administrativas (Admin y Staff):**
   * *Acción:* Remover el selector público de roles ("Modo Demo") de la barra de navegación pública. La visualización de administración solo se activará si el usuario autenticado cuenta con rol administrativo explícito verificado en sus metadatos.
   * *Razón:* Evita que un visitante o socio ordinario acceda a datos de facturación, MRR, nóminas o configuración de red LAN de torniquetes.
3. **Consolidación de Pantalla de Entrada Única:**
   * *Acción:* La ruta raíz `/*` renderizará directamente la pantalla de autenticación con pestañas si `!user && !authLoading`. Al autenticarse, renderizará el **Perfil de Usuario**.
   * *Razón:* Cumple al 100% la directiva del usuario, protegiendo las funciones internas antes del inicio de sesión.

---

### 4. Arquitectura Técnica & Diagrama de Flujo

```
┌─────────────────────────────────────────────────────────────┐
│                       VISITANTE                             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
               ¿Usuario Autenticado? (AuthContext)
                               │
             ┌─────────────────┴─────────────────┐
             │ NO                                │ SÍ
             ▼                                   ▼
┌───────────────────────────┐       ┌────────────────────────────────────────┐
│ PANTALLA INICIAL ACCESO   │       │          PERFIL DE USUARIO             │
│ (Login / Registro Pestaña)│       │  (Navegación Superior Modular)         │
│ - Google Sign-In          │       ├────────────────────────────────────────┤
│ - Correo & Contraseña     │       │ [Pase QR Dinámico & TOTP]              │
│ - Recuperar Contraseña    │       │ [Reloj / Cronómetro de Series]         │
└───────────────────────────┘       │ [Gemini AI Coach & Macronutrientes]    │
                                    │ [Rutina Sugerida & Periodización]      │
                                    │ [Progreso, Rachas & Récords PR]        │
                                    │ [Datos de Usuario & Suscripción]       │
                                    └────────────────────────────────────────┘
```

---

### 5. Plan de Verificación y Pruebas

* **Pruebas de Autenticación & Registro:**
  * Registro de nuevo usuario mediante formulario de registro con verificación de nombre, correo y contraseña.
  * Inicio de sesión con Google y validación de sesión persistida en el navegador.
  * Verificación de que un usuario no autenticado no puede visualizar ninguna sección privada.
* **Pruebas de Componentes del Perfil de Usuario:**
  * Rotación del token QR cada 45 segundos y validación del código TOTP.
  * Funcionamiento del cronómetro y descansos en el reloj de entrenamiento.
  * Recálculo dinámico de macronutrientes y calorías con Gemini AI Coach según peso y objetivo.
  * Visualización correcta del estado de suscripción y datos personales.
* **Pruebas de Suite y Compilación:**
  * Ejecución de `node --test test/*.test.mjs` para garantizar que no haya regresiones en los tests unitarios.
  * Ejecución de `compile_applet` para confirmar una compilación de producción impecable sin advertencias ni errores de TypeScript/Vite.
