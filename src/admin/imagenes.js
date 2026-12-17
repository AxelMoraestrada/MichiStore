const aBlob = (canvas, tipo, calidad) => new Promise((ok) => canvas.toBlob(ok, tipo, calidad));

/**
 * Reduce una foto a máximo 1400 px y la convierte a WebP (o JPG si el
 * navegador no lo soporta), para que la tienda cargue rápido.
 */
export async function prepararImagen(archivo, maxLado = 1400) {
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, maxLado / Math.max(imagen.width, imagen.height));
  const ancho = Math.round(imagen.width * escala);
  const alto = Math.round(imagen.height * escala);

  const canvas = document.createElement("canvas");
  canvas.width = ancho;
  canvas.height = alto;
  canvas.getContext("2d").drawImage(imagen, 0, 0, ancho, alto);
  imagen.close?.();

  let blob = await aBlob(canvas, "image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await aBlob(canvas, "image/jpeg", 0.85);
  return blob;
}
