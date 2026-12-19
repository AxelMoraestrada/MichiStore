# Mich iStore

Plataforma web de comercio electrónico y gestión para **Mich iStore**, dedicada a la comercialización de iPhones nuevos y seminuevos importados de EE. UU., con salud de batería visible y pedidos directos por WhatsApp. Envíos a todo el Perú (Lima contraentrega; otros distritos y provincias por Shalom).

Construida con **HTML5**, **CSS3**, **JavaScript Vanilla (ES Modules)**, **Vite 5**, **Tailwind CSS 3.4** y **Supabase (BaaS)**.

---

## Arquitectura del sistema

<img width="864" height="1152" alt="image" src="https://github.com/user-attachments/assets/61164bf5-5111-4f30-8874-23cf136d5168" />


## Flujo operativo

Mich iStore integra el recorrido completo del cliente y la gestión administrativa en tiempo real con Supabase:

1. El cliente ingresa a la tienda web y explora el catálogo de iPhones nuevos y seminuevos.
2. Revisa los detalles clave del equipo: capacidad, color, salud de batería, estado y visor de fotografías.
3. Selecciona el iPhone deseado y hace clic en el botón de contacto por WhatsApp.
4. Se genera automáticamente un enlace `wa.me` con los datos del equipo para coordinar la compra o envío.
5. El administrador inicia sesión de forma segura en el panel privado mediante Supabase Auth.
6. Gestiona el inventario (CRUD) de productos, stock, precios, visibilidad y destacados en PostgreSQL.
7. Sube fotografías de equipos y entregas a clientes en Supabase Storage (`bucket: productos`) asociando sus URLs públicas.
8. Registra costos de importación, tipo de cambio, ventas, ganancias y **egresos independientes** (gastos extras del negocio como cargadores, publicidad, bolsas o flete) para el control financiero.

<img width="1344" height="756" alt="image" src="https://github.com/user-attachments/assets/b0f3deda-08b4-4eb0-b871-56c5dec8b53c" />


El sistema se organiza en **cinco capas**:
1. **Usuarios:** Clientes (navegador web) y Administrador (panel privado autenticado).
2. **Frontend / Presentación:** Aplicación web dividida en *Tienda Pública* (catálogo, destacados, detalle, visor de fotos y pedidos por WhatsApp) y *Panel Administrativo* (CRUD de productos, imágenes, stock, clientes, costos, ventas, ganancias, egresos y tipo de cambio).
3. **Lógica de aplicación e integración:** Módulos en `src/` para inicialización de Supabase, consumo de API, cálculos financieros y generación de enlaces `wa.me`.
4. **Backend como Servicio (Supabase):**
   - **Auth:** Autenticación y gestión de sesión del administrador.
   - **Database (PostgreSQL):** Tablas `productos`, `costos`, `egresos` y `ajustes`.
   - **Storage:** Bucket `productos` para almacenamiento y URLs públicas de fotografías.
   - **Seguridad:** Variables de entorno y políticas RLS (Row Level Security).
5. **Servicios externos y despliegue:** WhatsApp (`wa.me`), GitHub (control de versiones) y Vercel (hosting y CI/CD).

---

## Requisitos

- Node.js 18 o superior
- Cuenta y proyecto configurado en **Supabase**

## Variables de entorno

Copia `.env.example` a `.env` y completa tus credenciales:

```env
VITE_WHATSAPP_NUMBER=519XXXXXXXX
VITE_SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon

*(En Vercel, configúralas en **Settings → Environment Variables**).*

## Comandos

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo (http://localhost:5173)
npm run build      # compilar para producción (carpeta dist/)
npm run preview    # ver la versión compilada
npm run lint       # revisar el código con ESLint
```

## Estructura del proyecto

```text
├── Arquitectura General del Sistema - Mich iStore.jpeg
├── index.html                        Estructura principal y SEO
├── public/                           Archivos estáticos (favicon)
├── src/
│   ├── main.js                       Punto de entrada de la tienda pública
│   ├── components/                   Componentes visuales de la tienda
│   ├── data/
│   │   └── api.js                    Consulta y transformación de productos
│   ├── lib/
│   │   └── supabase.js               Inicialización del cliente Supabase
│   ├── utils/
│   │   └── whatsapp.js               Generación de enlaces y mensajes wa.me
│   ├── styles/                       Hojas de estilos divididas por secciones
│   └── admin/
│       ├── main.js                   Punto de entrada del panel administrativo
│       ├── api.js                    Operaciones CRUD y servicios administrativos
│       └── calculos.js               Cálculos de costos, ventas y ganancias
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── eslint.config.js
```

## Gestión de catálogo, clientes, costos, egresos y ajustes

El inventario y las finanzas se gestionan de forma dinámica desde el **Panel Administrativo** autenticado con Supabase Auth:
- **Productos:** Crear, editar o eliminar iPhones (modelo, capacidad, color, batería, precio, stock, visibilidad y destacados).
- **Clientes:** Gestionar la galería de fotos de entregas y clientes en Supabase Storage (`bucket: productos`).
- **Costos y ventas:** Registrar costos de importación y ventas para visualizar el resumen de ganancias.
- **Egresos:** Módulo independiente para registrar gastos extras del negocio (concepto, monto en S/ y fecha), con filtro por mes, edición directa en tabla, totalizador automático y exportación a Excel. No se suma ni se resta de la ganancia de Costos y ventas.
- **Resumen y Ajustes:** Vista consolidada y configuración del tipo de cambio y parámetros generales desde la tabla `ajustes`.

## Configuración de Supabase (Backend)

El proyecto espera la siguiente estructura en Supabase:
- **Tablas PostgreSQL:** `productos`, `costos`, `egresos` y `ajustes`.
- **Storage:** Un bucket público llamado `productos`.
- **Seguridad (RLS):** Habilitar Row Level Security para permitir lectura pública del catálogo y restringir inserción, edición y borrado únicamente al administrador autenticado.

## Publicar en Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com): **Add New → Project** e importa el repositorio.
3. Configura las variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_NUMBER`).
4. Vercel detecta Vite automáticamente (Build: `npm run build`, Output: `dist`). Pulsa **Deploy**.

## Pendiente al publicar

En `index.html`, `og:image` y el campo `url` del JSON-LD apuntan a `michistore-omega.vercel.app`. Cámbialos por tu dominio final y agrega la imagen de vista previa.
