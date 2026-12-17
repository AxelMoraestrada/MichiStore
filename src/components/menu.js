/** Menú móvil: abre/cierra con el botón y se cierra al elegir un enlace. */
export function initMenu() {
  const boton = document.getElementById("menu-btn");
  if (!boton) return;

  boton.addEventListener("click", () => {
    const abierto = boton.getAttribute("aria-expanded") === "true";
    boton.setAttribute("aria-expanded", String(!abierto));
  });

  document.querySelectorAll("#menu a").forEach((enlace) => {
    enlace.addEventListener("click", () => boton.setAttribute("aria-expanded", "false"));
  });
}
