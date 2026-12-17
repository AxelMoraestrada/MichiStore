import { WHATSAPP_NUMBER, NOMBRE_TIENDA } from "../config.js";
import { formatPrecio } from "./format.js";

const base = `https://wa.me/${WHATSAPP_NUMBER}`;

const conTexto = (texto) => `${base}?text=${encodeURIComponent(texto)}`;

/** Enlace general, sin mensaje. */
export const enlaceGeneral = () => base;

/** Enlace para pedir un equipo concreto del stock. */
export const enlaceEquipo = (e) =>
  conTexto(`Hola ${NOMBRE_TIENDA}, me interesa el ${e.modelo} ${e.cap} (${e.color}) a ${formatPrecio(e.precio)}.`);

/** Enlace para consultar por otro modelo, por pedido. */
export const enlacePedido = () =>
  conTexto(`Hola ${NOMBRE_TIENDA}, quiero consultar por pedido otro modelo de iPhone. ¿Qué disponibilidad y precio tienen?`);
