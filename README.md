# Mich iStore

Plataforma web de comercio electrónico y gestión para **Mich iStore**, dedicada a la comercialización de iPhones nuevos y seminuevos importados de EE. UU., con salud de batería visible y pedidos directos por WhatsApp. Envíos a todo el Perú (Lima contraentrega; otros distritos y provincias por Shalom).

Construida con **HTML5**, **CSS3**, **JavaScript Vanilla (ES Modules)**, **Vite 5**, **Tailwind CSS 3.4** y **Supabase (BaaS)**.

---

## Arquitectura del sistema

<img width="2688" height="1512" alt="Arquitectura General del Sistema - Mich iStore" src="https://github.com/user-attachments/assets/8153f3f1-5bc1-4f87-b32d-47a236c6fb08" />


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
VITE_SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon
