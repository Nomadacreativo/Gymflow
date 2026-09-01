# Gymflow - Next-Gen Gym Management & Athlete Platform

**Gymflow** es una plataforma integral de gestión de gimnasios, control de accesos en tiempo real con torniquetes biométricos y códigos QR dinámicos almacenados en **Google Cloud Firestore**, asistencia de entrenamiento inteligente con **Gemini AI**, planes de nutrición y directorio de atletas.

---

## 🚀 Características Principales

- **Control de Acceso Digital y Torniquetes:**
  - Generación de pases QR dinámicos con token único persistido en Cloud Firestore.
  - Temporizador dinámico TOTP y simulación de escaneo en torniquetes ZKTeco SpeedGate.
  - Registro de auditoría en tiempo real con filtro por estado (`Permitido`, `Denegado`, `Entrada/Salida`).
- **Coach Virtual con Gemini AI:**
  - Generación y ajuste inteligente de rutinas de hipertrofia, fuerza y resistencia según métricas del socio.
  - Creación y cálculo de macronutrientes adaptativos (proteínas, carbohidratos, grasas).
  - Chat interactivo multi-rol y análisis de rendimiento.
- **Gestión Multi-Rol:**
  - Panel diferenciado para **Socios (MEMBER)**, **Entrenadores (COACH)** y **Administradores (ADMIN)**.
  - Conmutador interactivo de roles para pruebas operativas.
- **Diseño Kinetic Noir:**
  - Estética cyberpunk de alto contraste: Fondo púrpura profundo (`#1A0046`), acentos Electric Lime (`#C3F400`), tipografías futuristas y tarjetas con efecto Glassmorphism.

---

## 🛠️ Tecnologías Utilizadas

- **Kotlin & Jetpack Compose:** UI declarativa 100% moderna siguiendo Material Design 3.
- **Firebase:**
  - **Firebase Authentication:** Gestión segura de sesiones de usuarios y credenciales.
  - **Cloud Firestore:** Almacenamiento distribuido NoSQL para pases QR, eventos de torniquete, planes y socios.
- **Google Generative AI SDK (Gemini):** Modelos `gemini-2.5-flash` para recomendaciones y asistentes.
- **Kotlin Coroutines & StateFlow:** Flujo de datos reactivo y arquitectura MVVM limpia.

---

## 📦 Instrucciones para Subir a GitHub

1. **Inicializar o clonar el repositorio:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Gymflow Android App"
   ```

2. **Vincular a tu repositorio remoto de GitHub:**
   ```bash
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/gymflow.git
   git push -u origin main
   ```

3. **Variables de Entorno y Secretos:**
   - Si utilizas Firebase o Gemini API Keys, agrégalas en tu archivo `.env` o en la consola de secretos de CI/CD (GitHub Secrets).
   - El archivo `google-services.json` debe ubicarse en `/app/google-services.json` si descargas las credenciales de tu consola de Firebase.

---

## 🌐 Implementación y Distribución en Hostinger

Para implementar Gymflow en **Hostinger** (hosting web / VPS / Cloud):

### 1. Generación del APK / Bundle de Producción
En tu terminal local o mediante Gradle:
```bash
./gradlew assembleRelease
# o para pruebas:
./gradlew assembleDebug
```
El archivo generado se ubicará en `app/build/outputs/apk/debug/app-debug.apk` o `app/build/outputs/apk/release/app-release.apk`.

### 2. Subir APK a Hostinger para Descarga Directa
1. Ingresa a **Hostinger hPanel** > **Administrador de Archivos** (o vía SFTP).
2. En tu carpeta `public_html/`, crea una carpeta `downloads/` o `app/`.
3. Sube el archivo `gymflow.apk`.
4. Los usuarios podrán instalar tu aplicación directamente accediendo a `https://tudominio.com/downloads/gymflow.apk`.

### 3. Crear una Landing Page de Descarga en Hostinger
Crea un archivo `index.html` en tu `public_html/` con un botón de descarga que apunte a tu APK:
```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Descargar Gymflow App</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { background: #1a0046; color: #fff; font-family: sans-serif; text-align: center; padding: 50px 20px; }
    .btn { background: #c3f400; color: #1a0046; padding: 16px 32px; font-weight: bold; border-radius: 30px; text-decoration: none; display: inline-block; margin-top: 20px; font-size: 18px; }
  </style>
</head>
<body>
  <h1>⚡ Gymflow App</h1>
  <p>Acceso inteligente a torniquetes, rutinas de entrenamiento y nutrición AI.</p>
  <a href="downloads/gymflow.apk" class="btn">Descargar APK para Android</a>
</body>
</html>
```

---

## 📄 Licencia
Este proyecto es privado y propiedad de Gymflow. Todos los derechos reservados.
