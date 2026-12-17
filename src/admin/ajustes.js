import { esc } from "../utils/format.js";
import { num } from "./calculos.js";
import { toast, mensajeError, esTablaFaltante } from "./ui.js";

/** Módulo "Ajustes": tipo de cambio por defecto para los equipos nuevos. */
export async function montarAjustes(raiz, api, usuario) {
  raiz.innerHTML = `
    <div class="ad-cab"><div><h1>Ajustes</h1><p class="ad-sub">Valores que se usan al agregar equipos nuevos.</p></div></div>
    <form class="ad-tarjeta-ajuste" id="a-form" novalidate>
      <label class="ad-campo">Tipo de cambio por defecto (S/ por cada US$ 1)
        <input id="a-tc" type="number" inputmode="decimal" min="0.0001" step="0.0001" value="3.5" disabled />
        <small>Se aplica a los equipos que agregues desde ahora. Los que ya cargaste conservan su propio tipo de cambio, y puedes cambiarlo fila por fila.</small>
      </label>
      <p class="ad-error" id="a-error" role="alert" hidden></p>
      <div><button class="ad-btn ad-btn-pri" type="submit" id="a-guardar" disabled>Guardar</button></div>
    </form>
    <p class="ad-pie">Sesión iniciada como <b>${esc(usuario.email)}</b>.</p>`;
  const $ = (id) => raiz.querySelector(`#${id}`);

  try {
    const ajustes = await api.obtenerAjustes();
    if (num(ajustes.tipo_cambio) > 0) $("a-tc").value = num(ajustes.tipo_cambio);
    $("a-tc").disabled = false;
    $("a-guardar").disabled = false;
  } catch (error) {
    $("a-error").textContent = esTablaFaltante(error)
      ? "Falta un paso en Supabase: ejecuta supabase/costos.sql en el SQL Editor y recarga."
      : mensajeError(error);
    $("a-error").hidden = false;
    return;
  }

  $("a-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const valor = num($("a-tc").value);
    $("a-error").hidden = true;
    if (valor <= 0) {
      $("a-error").textContent = "Escribe un tipo de cambio mayor a 0.";
      $("a-error").hidden = false;
      return;
    }
    $("a-guardar").disabled = true;
    try {
      await api.guardarAjuste("tipo_cambio", valor);
      toast("Tipo de cambio guardado.");
    } catch (error) {
      toast(mensajeError(error), "error");
    } finally {
      $("a-guardar").disabled = false;
    }
  });
}
