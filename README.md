# Mich iStore — Landing page

Landing page de **Mich iStore**: iPhones nuevos y seminuevos importados de EE. UU., con la salud de batería a la vista y pedido por WhatsApp. Envíos a todo el Perú (Lima contraentrega; otros distritos y provincias por Shalom).

Hecha con **Vite** + **Tailwind CSS** + JavaScript vanilla.

## Requisitos

- Node.js 18 o superior

## Comandos

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo (http://localhost:5173)
npm run build      # compilar para producción (carpeta dist/)
npm run preview    # ver la versión compilada
npm run lint       # revisar el código con ESLint
```

## Estructura

```
├── index.html            Estructura de la página y SEO
├── public/               Archivos estáticos (favicon)
├── src/
│   ├── main.js           Punto de entrada
│   ├── config.js         Número de WhatsApp y nombre de la tienda
│   ├── data/equipos.js   Equipos en stock  ← aquí se editan los iPhone y precios
│   ├── components/       Catálogo, destacado, modal, menú, ilustración
│   ├── utils/            Formato de precios y enlaces de WhatsApp
│   └── styles/           CSS dividido por secciones (main.css los importa)
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── eslint.config.js
```

## Cómo actualizar el catálogo

Edita `src/data/equipos.js`: agrega, quita o cambia equipos (modelo, capacidad, color, batería, precio y estado). La página los ordena sola de menor a mayor precio.

## Cambiar el número de WhatsApp

Copia `.env.example` a `.env` y cambia `VITE_WHATSAPP_NUMBER` (código de país + número, sin `+`). En Vercel se configura en *Settings → Environment Variables*.

## Publicar en Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En vercel.com: **Add New → Project** e importa el repositorio.
3. Vercel detecta Vite solo (Build: `npm run build`, Output: `dist`). Pulsa **Deploy**.

## Pendiente al publicar

En `index.html`, `og:image` y el campo `url` del JSON-LD apuntan a `michistore-omega.vercel.app`. Cámbialos por tu dominio final y agrega la imagen de vista previa.
