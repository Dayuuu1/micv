# MiCV — Constructor de currículums en línea

Aplicación web para que los usuarios creen su cuenta, construyan su CV con vista previa en tiempo real,
lo personalicen y lo descarguen en PDF de alta calidad. Los CV quedan guardados para actualizarlos con el tiempo.

## Funciones

- **Cuentas de usuario**: registro, inicio de sesión, cambio de contraseña y borrado de cuenta.
- **Varios CV por usuario**: crear (en blanco o con ejemplo), duplicar, renombrar y eliminar.
- **Editor con vista previa paginada en vivo**: lo que ves es exactamente lo que sale en el PDF.
- **Secciones**: perfil, experiencia, formación, habilidades, idiomas, proyectos, certificaciones, cursos,
  premios, voluntariado, publicaciones, intereses, referencias y secciones personalizadas.
  Se pueden reordenar, ocultar, renombrar, mover de columna y forzar salto de página.
- **Foto** con recorte y zoom en el navegador (se guarda en la base de datos).
- **7 plantillas**: Aurora, Elegante, Ejecutivo, Clásico, Horizonte, Minimal y ATS.
- **Personalización**: color, 17 tipografías, tamaño de texto, interlineado, espaciado, márgenes,
  estilo de títulos, forma/tamaño/filtro de la foto, estilo de niveles, formato de fecha,
  idioma de los títulos (es/en), A4 o Carta, posición de la columna lateral.
- **Autoguardado**, deshacer/rehacer (Ctrl+Z / Ctrl+Y) y guardado manual (Ctrl+S).
- **Enlace público** opcional para compartir el CV (no indexado en buscadores) con descarga en PDF.
- **Mis documentos y anexos**: biblioteca de certificados, constancias y títulos (PDF, JPG o PNG, hasta
  20 MB por archivo). En la pestaña *Anexos* de cada CV se eligen y ordenan; al descargar o imprimir se
  genera un único PDF «CV + anexos» (las imágenes se ajustan a página A4/Carta vertical u horizontal).
  El enlace público nunca incluye los anexos, porque suelen contener datos personales.
- **Exportar/importar** los datos del CV en JSON.

## Tecnología y por qué

| Pieza | Elección |
| --- | --- |
| Lenguaje | **TypeScript** (frontend y backend en un solo lenguaje) |
| Framework | **Next.js 16** (App Router, React 19) |
| PDF | **Puppeteer + Chrome headless**: renderiza HTML/CSS a PDF con fidelidad total (fotos, fuentes, colores, enlaces clicables y texto seleccionable/legible por ATS) |
| Base de datos | **Prisma 7** con SQLite en desarrollo (cambiable a PostgreSQL) |
| Estilos | Tailwind CSS 4 |
| Sesiones | Cookie httpOnly firmada (JWT con `jose`) + contraseñas con `bcrypt` |

La clave del diseño es que **una sola función** (`src/resume/render.ts`) genera el HTML del CV. La usan la vista
previa del navegador y el generador de PDF del servidor, así ambos son idénticos.

## Puesta en marcha (desarrollo)

Requisitos: Node.js 20 o superior.

```bash
npm install            # instala dependencias y genera el cliente de Prisma
cp .env.example .env   # y pon un AUTH_SECRET largo y aleatorio
npm run db:migrate     # crea la base de datos SQLite
npm run dev            # http://localhost:3000
```

Generar un secreto:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

> Con npm 11+, los scripts de instalación de `puppeteer`, `better-sqlite3` y `prisma` ya están aprobados en
> `package.json` (`allowScripts`). Puppeteer descarga su propio Chrome la primera vez.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilar y ejecutar en producción |
| `npm run db:migrate` | Crear/aplicar migraciones en desarrollo |
| `npm run db:deploy` | Aplicar migraciones en producción |
| `npm run samples -- carpeta` | Genera un PDF de ejemplo por plantilla |
| `npm run fonts:copy` | Copia las fuentes de `@fontsource` a `public/fonts` |

## Estructura

```
prisma/schema.prisma        Modelos: User, Resume (datos en JSON), Photo
src/resume/                 Núcleo isomórfico del CV
  types.ts, sections.ts     Modelo de datos y definición de secciones
  render.ts                 HTML + CSS del CV (vista previa y PDF)
  templates/                Metadatos y estilos de cada plantilla
  normalize.ts              Saneamiento/validación de datos y ajustes
src/lib/                    Servidor: base de datos, sesión, auth, PDF
src/app/api/                API REST (auth, resumes, photos, public)
src/components/editor/      Editor (contenido, diseño, foto, compartir)
src/components/preview/     Vista previa paginada y miniaturas
src/assets/images/          Fotos de la web (optimizadas con next/image)
public/images/              Retrato de muestra de las miniaturas de ejemplo
```

### Fotografías

Las fotos de la portada, el acceso y el panel son de [Pexels](https://www.pexels.com)
(licencia libre, también para uso comercial). El origen de cada una está en
[`src/assets/images/CREDITOS.md`](src/assets/images/CREDITOS.md). Para cambiar una, reemplaza el
archivo manteniendo el nombre; `next/image` genera los tamaños y el desenfoque de carga.

### Añadir una plantilla

1. Añade su id a `TemplateId` en `src/resume/types.ts`.
2. Registra nombre, disposición y estilo por defecto en `src/resume/templates/meta.ts`.
3. Escribe su CSS en `src/resume/templates/styles.ts` y su estructura en `templateBody()` de `render.ts`.

## Despliegue en producción

Necesitas un servidor que pueda ejecutar Chrome headless (VPS, Docker, Railway, Render, Fly.io…).
En Vercel/serverless habría que usar `puppeteer-core` + `@sparticuz/chromium`.

1. **Base de datos**: para varios usuarios concurrentes se recomienda PostgreSQL:
   - `npm i @prisma/adapter-pg pg`
   - En `prisma/schema.prisma` cambia `provider = "postgresql"`.
   - En `src/lib/db.ts` usa `new PrismaPg({ connectionString: process.env.DATABASE_URL })`.
   - Borra `prisma/migrations` y ejecuta `npm run db:migrate` para crear la migración inicial de Postgres.
2. Variables de entorno: `DATABASE_URL` y `AUTH_SECRET` (distinto al de desarrollo).
3. `npm ci && npm run db:deploy && npm run build && npm start`
4. En Linux, Chrome necesita librerías del sistema (en Debian/Ubuntu: `npx puppeteer browsers install chrome --install-deps`).
5. Sirve la app tras HTTPS (las cookies de sesión se marcan `secure` en producción).

## Seguridad

- Todo el contenido del usuario se escapa al generar HTML; los enlaces solo admiten `http(s)`, `mailto` y `tel`.
- Colores, fuentes y números de los ajustes se validan antes de llegar al CSS.
- El PDF se genera con JavaScript desactivado y sin acceso a red (fuentes y foto van incrustadas).
- Las fotos se validan por su contenido real (JPG/PNG/WebP) y solo las ve su dueño.
- Protección CSRF por cookie `SameSite=Lax` + comprobación de `Origin`.
- Límite de intentos de login/registro (en memoria; con varias instancias conviene usar Redis).

## Pendiente / ideas

- Recuperación de contraseña por correo (requiere un proveedor de email).
- Arrastrar y soltar para reordenar (ahora con botones subir/bajar).
- Más idiomas para los títulos del CV.
