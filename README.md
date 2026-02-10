# MY WALLET - Billetera Virtual Bitcoin

## Información del Proyecto
- **Nombre:** Matias_Poblete_20260209
- **Estudiante:** Matías Poblete
- **Asignatura:** Herramientas de Programación Móvil (HERPM1305_DES)
- **Semana:** 7 - Acceso a Redes de Servicio
- **Fecha:** 09 de febrero de 2026

## Descripción
Aplicación Android de billetera virtual enfocada en Bitcoin que consume la API de mindicador.cl para mostrar cotizaciones históricas del criptoactivo.

## Características
- **SplashScreen** con temática Bitcoin usando `androidx.core:core-splashscreen`
- **Login con SharedPreferences** para persistencia de sesión
- **Consumo de API REST** (https://mindicador.cl/api/bitcoin) usando `HttpURLConnection`
- **AsyncTask** para operaciones de red en segundo plano
- **Deserialización JSON** con `JSONObject` y `JSONArray`
- **Verificación de red** con `ConnectivityManager` y `NetworkCapabilities`
- **ListView** con adaptador personalizado y patrón ViewHolder

## Requisitos
- Android Studio Hedgehog (2023.1.1) o superior
- JDK 17
- Kotlin 2.0+
- SDK mínimo: API 26 (Android 8.0)
- SDK objetivo: API 35

## Compilación
1. Abrir el proyecto en Android Studio
2. Sincronizar Gradle (File > Sync Project with Gradle Files)
3. Ejecutar en emulador o dispositivo con API 26+

## Credenciales de Prueba
- **Usuario:** admin
- **Contraseña:** 1234

## Estructura del Proyecto
```
app/src/main/
├── java/com/mywallet/app/
│   ├── SplashActivity.kt      # Pantalla de bienvenida
│   ├── LoginActivity.kt       # Login con SharedPreferences
│   ├── MainActivity.kt        # Pantalla principal
│   ├── BitcoinApiTask.kt      # AsyncTask para API
│   ├── BitcoinAdapter.kt      # Adaptador del ListView
│   ├── BitcoinItem.kt         # Modelo de datos
│   └── NetworkUtils.kt        # Utilidad de red
├── res/
│   ├── layout/                 # Layouts XML
│   ├── drawable/               # Íconos y fondos
│   └── values/                 # Colores, strings, temas
└── AndroidManifest.xml         # Permisos y Activities
```

## Permisos
- `INTERNET` - Acceso a la API de mindicador.cl
- `ACCESS_NETWORK_STATE` - Verificación de conectividad
