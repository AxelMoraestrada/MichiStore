/** Modelos que se pueden elegir en el panel de administración. */
export const MODELOS = [
  "iPhone 13", "iPhone 13 Pro", "iPhone 13 Pro Max",
  "iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max",
  "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max",
  "iPhone 16e", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max",
  "iPhone 17", "iPhone Air", "iPhone 17 Pro", "iPhone 17 Pro Max",
];

export const CAPACIDADES = ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB"];

/** Generación a partir del nombre ("iPhone 15 Pro" → 15). Devuelve null si no hay número. */
export function generacionDe(modelo) {
  const m = /iphone\s+(\d+)/i.exec(modelo);
  return m ? Number(m[1]) : null;
}
