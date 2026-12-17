# Mich iStore

Plataforma web de comercio electrónico y gestión para **Mich iStore**, dedicada a la comercialización de iPhones nuevos y seminuevos importados de EE. UU., con salud de batería visible y pedidos directos por WhatsApp. Envíos a todo el Perú (Lima contraentrega; otros distritos y provincias por Shalom).

Construida con **HTML5**, **CSS3**, **JavaScript Vanilla (ES Modules)**, **Vite 5**, **Tailwind CSS 3.4** y **Supabase (BaaS)**.

---

## Arquitectura del sistema

<img width="2688" height="1512" alt="Arquitectura General del Sistema - Mich iStore" src="https://github.com/user-attachments/assets/8153f3f1-5bc1-4f87-b32d-47a236c6fb08" />

## Flujo operativo

Mich iStore integra el recorrido completo del cliente y la gestión administrativa en tiempo real con Supabase:

1. El cliente ingresa a la tienda web y explora el catálogo de iPhones nuevos y seminuevos.
2. Revisa los detalles clave del equipo: capacidad, color, salud de batería, estado y visor de fotografías.
3. Selecciona el iPhone deseado y hace clic en el botón de contacto por WhatsApp.
4. Se genera automáticamente un enlace `wa.me` con los datos del equipo para coordinar la compra o envío.
5. El administrador inicia sesión de forma segura en el panel privado mediante Supabase Auth.
6. Gestiona el inventario (CRUD) de productos, stock, precios, visibilidad y destacados en PostgreSQL.
7. Sube fotografías de equipos y entregas a clientes en Supabase Storage (`bucket: productos`) asociando sus URLs públicas.
8. Registra costos de importación, tipo de cambio, ventas y ganancias para el control financiero del negocio[cite: 27].
<img width="1344" height="756" alt="image" src="https://github.com/user-attachments/assets/7e3f3e31-0239-4ffa-9c91-01351725380c" />



El sistema se organiza en **cinco capas**:
1. **Usuarios:** Clientes (navegador web) y Administrador (panel privado autenticado).
2. **Frontend / Presentación:** Aplicación web dividida en *Tienda Pública* (catálogo, destacados, detalle, visor de fotos y pedidos por WhatsApp) y *Panel Administrativo* (CRUD de productos, imágenes, stock, costos, ventas, ganancias y tipo de cambio).
3. **Lógica de aplicación e integración:** Módulos en `src/` para inicialización de Supabase, consumo de API, cálculos financieros y generación de enlaces `wa.me`.
4. **Backend como Servicio (Supabase):**
   - **Auth:** Autenticación y gestión de sesión del administrador.
   - **Database (PostgreSQL):** Tablas `productos`, `costos` y `ajustes`.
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
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon
```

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

## Gestión de catálogo, costos y ajustes

El inventario se gestiona de forma dinámica desde el **Panel Administrativo** autenticado con Supabase Auth:
- Crear, editar o eliminar iPhones (modelo, capacidad, color, batería, precio, stock, visibilidad y destacados).
- Subir y eliminar fotografías directamente en Supabase Storage (`bucket: productos`).
- Registrar costos y ventas para visualizar el resumen de ganancias.
- Configurar el tipo de cambio y parámetros generales desde la tabla `ajustes`.

## Configuración de Supabase (Backend)

El proyecto espera la siguiente estructura en Supabase:
- **Tablas PostgreSQL:** `productos`, `costos` y `ajustes`.
- **Storage:** Un bucket público llamado `productos`.
- **Seguridad (RLS):** Habilitar Row Level Security para permitir lectura pública del catálogo y restringir inserción, edición y borrado únicamente al administrador autenticado.

## Publicar en Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com): **Add New → Project** e importa el repositorio.
3. Configura las variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_NUMBER`).
4. Vercel detecta Vite automáticamente (Build: `npm run build`, Output: `dist`). Pulsa **Deploy**.

## Pendiente al publicar

En `index.html`, `og:image` y el campo `url` del JSON-LD apuntan a `michistore-omega.vercel.app`. Cámbialos por tu dominio final y agrega la imagen de vista previa.
