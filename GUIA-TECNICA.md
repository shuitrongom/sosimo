# Guía técnica · Sitio SOSIMO® (para el desarrollador)

## Arquitectura

```
Cliente edita en el Administrador (Sanity Studio)
        │  pulsa "Publish"
        ▼
Sanity (contenido + fotos + videos + modelos .glb en su CDN)
        │  webhook
        ▼
Cloudflare Pages reconstruye el sitio (Astro → HTML estático)
        │
        ▼
www.sosimosm.com  (red global de Cloudflare, el dominio ya está ahí)
        └─ /api/contact → Cloudflare Function → correo vía Resend
```

| Carpeta | Qué es | Tecnología |
|---|---|---|
| `studio/` | Panel de administración | Sanity Studio v3 |
| `web/` | Sitio público | Astro 5 (estático), Three.js, TypeScript |
| `web/functions/api/contact.ts` | Envío del formulario | Cloudflare Pages Functions + Resend |

Lo que tiene el sitio: globo 3D interactivo con rutas, visor 3D de productos con giro libre y puntos de sensores, carga del `.glb` real con compresión Draco, chatbot de preguntas y respuestas sin costo por uso, catálogo de productos con páginas propias, industrias con páginas propias, blog, galería de videos en ventana, cifras animadas, formulario con anti-spam, SEO técnico (sitemap, canonical, Open Graph, datos estructurados de Organization, Product, FAQPage, Article y Breadcrumb), Google Analytics opcional, encabezados de seguridad y caché.

---

## Paso 1 · Crear el proyecto de Sanity (una sola vez)

1. Entra a https://www.sanity.io/manage e inicia sesión (idealmente con una cuenta **del cliente**, para que el contenido sea suyo).
2. **Create new project** → nombre `SOSIMO` → dataset `production` → plan **Free**.
3. Copia el **Project ID**.
4. Pégalo en **dos** lugares:
   - `studio/project.ts` → `projectId = 'TU_ID'`
   - `web/.env` (copia `web/.env.example` como `web/.env`) → `PUBLIC_SANITY_PROJECT_ID=TU_ID`

> Antes de cotizar, revisa los límites actuales del plan Free de Sanity (usuarios, almacenamiento de archivos, solicitudes). No los verifiqué.

## Paso 2 · Instalar y cargar el contenido inicial

```cmd
cd c:\Users\Serch\Documents\sosimo\sitio\studio
npm install
npx sanity login
npx sanity cors add http://localhost:3333 --credentials
npx sanity cors add http://localhost:4321
npm run seed
npm run dev
```

- `npm run seed` carga 29 documentos con el contenido de los PDF: inicio, 5 productos, 6 industrias, 3 videos vacíos y 13 preguntas del chatbot.
- `npm run dev` abre el administrador en http://localhost:3333.

## Paso 3 · Probar el sitio en tu computadora

En **otra** terminal:

```cmd
cd c:\Users\Serch\Documents\sosimo\sitio\web
npm install
npm run dev
```

Abre http://localhost:4321. Para ver un cambio del administrador en modo local, recarga la página.

Prueba la versión final (igual a producción):

```cmd
npm run build
npm run preview
```

> Si `npm run build` falla, pégame el error completo. No lo he podido compilar aquí: las dependencias no están instaladas y el contenido vive en tu proyecto de Sanity.

## Paso 4 · Publicar el administrador

Hay dos lugares posibles. En ambos el **contenido** vive en Sanity; solo cambia dónde se abre el panel.

**Opción 2 · En su propio dominio: `admin.sosimosm.com` (Cloudflare Pages, gratis)**
1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → mismo repo.
2. Nombre del proyecto `sosimo-admin` · Root directory `studio` · Build command `npm run build` · Output `dist` · variable `NODE_VERSION` = `22`.
3. Custom domains → `admin.sosimosm.com` (en Squarespace: CNAME `admin` → `sosimo-admin.pages.dev`).
4. Permite ese dominio en Sanity (si no, el panel no puede iniciar sesión):
   ```cmd
   cd c:\Users\Serch\Documents\sosimo\sitio\studio
   npx sanity cors add https://admin.sosimosm.com --credentials
   npx sanity cors add https://sosimo-admin.pages.dev --credentials
   ```
   (`studio/static/_redirects` ya está incluido para que funcionen todas las rutas del panel.)

**Opción 1 · En Sanity (lo más simple): `sosimo.sanity.studio`**

```cmd
cd c:\Users\Serch\Documents\sosimo\sitio\studio
npm run deploy
```

Te pide un nombre: escribe `sosimo` → queda en **https://sosimo.sanity.studio**.
Invita al cliente: https://www.sanity.io/manage → proyecto → **Members** → **Invite** (rol *Editor*).

## Paso 5 · Publicar el sitio en Cloudflare Pages

**Opción recomendada: con GitHub** (cada publicación queda registrada y se puede revertir)

1. Sube la carpeta `sitio/` a un repositorio privado en GitHub (idealmente de la cuenta del cliente).
2. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → elige el repositorio.
3. Configuración de compilación:
   - Framework preset: **Astro**
   - Root directory: `web`
   - Build command: `npm run build`
   - Output directory: `dist`
4. **Environment variables**:

| Variable | Valor |
|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | tu Project ID |
| `PUBLIC_SANITY_DATASET` | `production` |
| `SITE_URL` | `https://www.sosimosm.com` |
| `NODE_VERSION` | `22` |

5. **Save and Deploy**.

**Opción rápida: sin GitHub, desde tu computadora**

```cmd
cd c:\Users\Serch\Documents\sosimo\sitio\web
npx wrangler login
npm run deploy
```

(con esta opción la reconstrucción automática del paso 7 no funciona: hay que correr `npm run deploy` después de cada cambio)

## Paso 6 · Conectar el dominio

> **Hoy el dominio está registrado en Squarespace y sus DNS también están ahí** (nameservers `nsd1–4.squarespacedns.com`). No hace falta tocar el dominio para probar: el sitio funciona en `https://sosimo.pages.dev`.

**Antes de cambiar nada:** en Squarespace → Domains → sosimosm.com → DNS, anota (o captura) **todos** los registros, en especial los **MX y TXT del correo** (`@sosimosm.com`). Si se pierden, dejan de llegar los correos. Confirma también con el cliente si el sitio actual de Squarespace tiene un plan pagado que deban cancelar.

**Opción A (recomendada): mover solo los DNS a Cloudflare.** El dominio se sigue pagando en Squarespace.
1. Cloudflare → **Add a domain** → `sosimosm.com` → plan Free. Revisa que copie todos los registros (compáralos con tu captura; agrega los que falten).
2. Squarespace → Domains → sosimosm.com → **Nameservers** → usar personalizados → pon los 2 que te da Cloudflare.
3. Cuando Cloudflare diga *Active* (minutos a horas): Pages → proyecto → **Custom domains** → agrega `www.sosimosm.com` y `sosimosm.com`.
4. Redirección de la raíz a `www`: Cloudflare → **Rules** → **Redirect Rules** → *Redirect from root to www*.

**Opción B: dejar los DNS en Squarespace.**
1. Pages → **Custom domains** → `www.sosimosm.com` → Cloudflare te muestra el CNAME a crear.
2. Squarespace → DNS → cambia el registro `www` a **CNAME** → `sosimo.pages.dev` (borra el CNAME a `ext-sq.squarespace.com`).
3. La raíz `sosimosm.com` no puede apuntar directo a Pages: configura en Squarespace una redirección de `sosimosm.com` a `https://www.sosimosm.com`.

Redirección de `sosimosm.com` a `www`: Cloudflare → **Rules** → **Redirect Rules** → *Redirect from root to www*.

## Paso 7 · Reconstrucción automática al publicar

1. Cloudflare → Pages → proyecto → **Settings** → **Builds** → **Deploy hooks** → **Add** → nombre `sanity` → copia la URL.
2. https://www.sanity.io/manage → proyecto → **API** → **Webhooks** → **Create webhook**:
   - URL: la del deploy hook
   - Dataset: `production`
   - Trigger on: **Create, Update, Delete**
   - Filter: `!(_id in path("drafts.**"))`
   - HTTP method: **POST**
3. Publica algo en el administrador y revisa en Cloudflare que empiece una compilación.

## Paso 8 · Formulario de contacto (correo)

1. Crea cuenta en https://resend.com → **Domains** → agrega `sosimosm.com` → copia los registros DNS que te da y agrégalos en Cloudflare DNS → espera a que diga *Verified*.
2. **API Keys** → crea una llave.
3. Cloudflare → Pages → proyecto → **Settings** → **Variables and Secrets** (en *Production*):

| Variable | Tipo | Valor |
|---|---|---|
| `RESEND_API_KEY` | **Secret** | la llave de Resend |
| `CONTACT_TO` | Text | `Victor.lunaont@sosimosm.com,mario.plata@sosimosm.com` |
| `CONTACT_FROM` | Text | `SOSIMO Web <web@sosimosm.com>` |

4. Vuelve a desplegar. Si las variables faltan, el formulario muestra un aviso y manda al visitante a WhatsApp.

**Anti-spam (opcional, recomendado):** Cloudflare → **Turnstile** → **Add widget** → dominio `sosimosm.com`. Pon la *Site key* en `PUBLIC_TURNSTILE_SITE_KEY` y la *Secret key* como secreto `TURNSTILE_SECRET`.

## Paso 9 · Google

1. https://search.google.com/search-console → agrega `sosimosm.com` como propiedad de **Dominio** → verifícala con el registro TXT en Cloudflare DNS.
2. Envía el sitemap: `https://www.sosimosm.com/sitemap-index.xml`.
3. (Opcional) Crea Google Analytics 4 y pon el ID `G-XXXX` en **Administrador → ⚙️ Datos del sitio → Google y estadísticas**.

---

## Antes de entregar al cliente

- [ ] El cliente confirma las cifras 95 %, 92 % y 340 %. Si no se pueden sostener, quitarlas o cambiar la nota.
- [ ] Permiso para usar la marca CARGOVIU® y las fotos del fabricante.
- [ ] Aviso de privacidad (el formulario recoge datos personales; en México aplica la LFPDPPP). Pegar su enlace en **Datos del sitio → Aviso de privacidad**.
- [ ] Logotipo en PNG transparente subido en **Datos del sitio**.
- [ ] Fotos reales de cada producto y los archivos `.glb`.
- [ ] Enlaces de los 3 videos.
- [ ] Probar en celular: portada, visor 3D, chatbot y formulario.
- [ ] Probar el formulario de punta a punta (llega el correo).
- [ ] Las cuentas de Sanity, GitHub, Cloudflare y Resend quedan a nombre del cliente, o queda claro por escrito quién las administra.
