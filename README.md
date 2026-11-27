# TradeLab — Personal Trading Intelligence (PWA)

App personal y privada para registrar y analizar tu trading. Funciona sin conexión, guarda todo en tu dispositivo (IndexedDB) y no envía datos a ningún servidor.

## 1. Publicarla gratis con HTTPS (necesario para instalarla)
Una PWA solo se instala desde HTTPS. Elige una opción; tus datos nunca se suben: solo se aloja el código.

**A) GitHub Pages (incluye despliegue automático)**
1. Crea un repositorio en github.com y sube el contenido de esta carpeta (rama `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Cada `git push` ejecuta las pruebas y publica en `https://TU_USUARIO.github.io/TU_REPO/`.

**B) Cloudflare Pages o Netlify (sin Git)**: crea una cuenta gratuita, elige “subir carpeta / drag & drop” y arrastra esta carpeta. Te darán una URL HTTPS.

## 2. Instalar
**Android (Chrome):** abre la URL → menú ⋮ → **Instalar app** (o botón “Instalar TradeLab” en Datos). Aparece como app en tu pantalla de inicio.
**Windows (Edge o Chrome):** abre la URL → icono de instalar en la barra de direcciones (o menú ⋯ → Aplicaciones → **Instalar este sitio como aplicación**). Se abre en su propia ventana y se agrega al menú Inicio.
Tras la primera carga funciona sin internet.

## 3. Respaldo y transferencia entre dispositivos
Datos → **Descargar respaldo JSON** (todas las tablas + capturas). En el otro dispositivo: Datos → **Restaurar respaldo**. Haz respaldos con frecuencia: si borras los datos del navegador, se pierden.

## 4. Actualizar
Sube los cambios y publica. Para forzar la actualización en los dispositivos, cambia `V="tradelab-v1"` en `sw.js` (p. ej. `v2`) en cada versión; la app se actualiza al volver a abrirla.

## 5. Desarrollo local
`python3 -m http.server 8080` y abre `http://localhost:8080`. Pruebas de cálculos: `node tests/calc.test.mjs`.

## 6. Estructura
`js/db.js` capa de datos y respaldo · `js/calc.js` cálculos puros · `js/main.js` interfaz · `sw.js` offline · `docs/data-model.md` modelo común PWA ↔ Flutter.

## 7. Estado
Hecho (Fase 1 base): resumen, calendario, operaciones con capturas, riesgo con semáforo y calculadora, cuentas, capital, tema, respaldo/restauración, instalación y offline.
Pendiente, en este orden: registro avanzado y filtros por periodo → analytics ampliados → estrategias, psicología, formación, checklists, metas → reportes e importación MT5 → backtesting, EAs → PIN/cifrado. Las tablas de todos esos módulos ya existen en la base y en el respaldo, así que no habrá que migrar datos al agregarlos.
