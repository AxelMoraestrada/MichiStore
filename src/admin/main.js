import "../styles/admin.css";
import { getSupabase, supabaseConfigurado } from "../lib/supabase.js";
import { mostrarPanel } from "./panel.js";
import { toast, mensajeError } from "./ui.js";
import { esc } from "../utils/format.js";

const raiz = document.getElementById("app");

function mostrarSinConfigurar() {
  raiz.innerHTML = `<div class="ad-login"><div class="ad-tarjeta">
    <h1>Falta configurar Supabase</h1>
    <p class="ad-sub">Agrega las variables <b>VITE_SUPABASE_URL</b> y <b>VITE_SUPABASE_ANON_KEY</b> (archivo <code>.env</code> en tu computadora, o <em>Environment Variables</em> en Vercel) y vuelve a publicar. Los pasos están en el README.</p>
  </div></div>`;
}

function mostrarLogin(sb) {
  raiz.innerHTML = `<div class="ad-login"><form class="ad-tarjeta" novalidate>
    <div class="ad-marca"><strong>Mich</strong><small>iStore · Panel</small></div>
    <h1>Iniciar sesión</h1>
    <label class="ad-campo">Correo<input id="correo" type="email" autocomplete="username" required /></label>
    <label class="ad-campo">Contraseña<input id="clave" type="password" autocomplete="current-password" required /></label>
    <p class="ad-error" id="login-error" role="alert" hidden></p>
    <button class="ad-btn ad-btn-pri" type="submit" id="entrar">Entrar</button>
  </form></div>`;

  raiz.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const error = raiz.querySelector("#login-error");
    const boton = raiz.querySelector("#entrar");
    error.hidden = true;
    boton.disabled = true;
    boton.textContent = "Entrando…";
    const { error: fallo } = await sb.auth.signInWithPassword({
      email: raiz.querySelector("#correo").value.trim(),
      password: raiz.querySelector("#clave").value,
    });
    if (fallo) {
      error.textContent = mensajeError(fallo);
      error.hidden = false;
      boton.disabled = false;
      boton.textContent = "Entrar";
    }
    // Si todo sale bien, onAuthStateChange muestra el panel.
  });
}

async function iniciar() {
  if (!supabaseConfigurado) return mostrarSinConfigurar();
  const sb = await getSupabase();

  let usuarioActual = null;
  const mostrar = (sesion) => {
    if (sesion?.user) {
      if (usuarioActual === sesion.user.id) return; // evita repintar al renovar el token
      usuarioActual = sesion.user.id;
      mostrarPanel(raiz, sesion.user, {
        alSalir: async () => {
          await sb.auth.signOut();
        },
      });
    } else {
      usuarioActual = null;
      mostrarLogin(sb);
    }
  };

  // setTimeout evita bloquear a Supabase si se hacen consultas dentro del evento
  sb.auth.onAuthStateChange((_evento, sesion) => setTimeout(() => mostrar(sesion), 0));
  const { data } = await sb.auth.getSession();
  mostrar(data.session);
}

iniciar().catch((error) => {
  raiz.innerHTML = `<div class="ad-login"><div class="ad-tarjeta"><h1>Error</h1><p class="ad-sub">${esc(mensajeError(error))}</p></div></div>`;
  toast("No se pudo iniciar el panel.", "error");
});
