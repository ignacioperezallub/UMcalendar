# UM Calendar 2027 · Estudiantes de Intercambio

Portal web de **solo lectura** (bilingüe Español / Inglés) para que los estudiantes extranjeros de intercambio en la **Universidad de Mendoza (UM)** consulten fácilmente mesas de exámenes, llamados, inicio/fin de clases, feriados y actividades de integración del **Primer Semestre 2027 (Marzo – Agosto)**.

Incluye calendarios separados para las **7 vistas por facultad/carrera**:
- **FCJS** — Facultad de Ciencias Jurídicas y Sociales
- **FAUD · Arquitectura y Urbanismo**
- **FAUD · Diseño**
- **Ingeniería**
- **Ciencias de la Salud**
- **Ciencias Económicas**
- **Ciencias Médicas**

---

## 1. Cómo editar o confirmar fechas (Opción A)

Todas las fechas, descripciones y estados aproximados viven en un único archivo JSON:

- [`src/data/calendarData.json`](src/data/calendarData.json)

### Para confirmar una fecha aproximada:
1. Abrí `src/data/calendarData.json`.
2. Buscá el evento por su `id` o título dentro de `faculties`, `holidays` o `activities`.
3. Actualizá `startDate` / `endDate` (formato `YYYY-MM-DD`).
4. Cambiá `"tentative": true` a `"tentative": false` para que pase de **~ Aprox.** a **Confirmado**.
5. Actualizá `"lastUpdated"` dentro de `"meta"` con la fecha del día.
6. Hacé `git commit` y `git push` a `main`: Cloudflare publicará la nueva versión automáticamente en segundos.

---

## 2. Cómo cambiar el logo placeholder

Actualmente se muestra un ícono temporal en `public/logo-placeholder.svg`.

- Podés reemplazar directamente [`public/logo-placeholder.svg`](public/logo-placeholder.svg) por el logo oficial (o agregar `public/logo.png` y actualizar `src="/logo.png"` en `src/components/Header.tsx` y `index.html`).

---

## 3. Cómo correrlo localmente

Requisitos: Node.js 20+.

```bash
npm install
npm run dev
```

Para validar los datos y compilar la versión de producción:

```bash
npm run validate
npm run build
```

---

## 4. Cómo publicarlo gratis en Cloudflare (Workers Builds / Pages)

El proyecto ya incluye `wrangler.jsonc` configurado para servir la carpeta `./dist` como sitio estático SPA en el plan gratuito de Cloudflare:

1. Entrá a tu panel de **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Import a repository**.
2. Conectá este repositorio de GitHub (`UMcalendar`).
3. Usá esta configuración de build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Deploy command (si usás Workers Builds):** `npx wrangler deploy`
4. Guardá y desplegá. Cada `git push` a `main` actualizará la web automáticamente sin costo.
