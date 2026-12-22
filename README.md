# Maquinita Torito 🐂

Juego de un botón en primera persona: pasan toros con puntaje, picas el botón
rojo para lanzar el lazo y picas rápido para jalar. Entre más vale el toro,
más fuerte jala. Solo puntos, sin dinero.

## Cómo se actualiza
Cada push a `main` compila el APK en GitHub Actions y lo publica en
**Releases**. La app revisa GitHub Releases al abrir y avisa si hay versión
nueva con botón de actualizar.

## Estructura
- `www/` — el juego (HTML autocontenido + `updater.js`)
- `resources/icon.png` — ícono de la app
- `scripts/prepare-android.mjs` — ícono, pantalla completa y versión
- `.github/workflows/build-apk.yml` — compila y publica el APK

Para sacar versión nueva: sube `version` en `package.json` y en
`www/updater.js` (APP_VERSION), push a `main`, y el release sale solo.
