// Estado de la sesión, compartido por toda la app (un "store" casero, sin Pinia).
import { ref, computed } from 'vue';
import { api } from './api.js';

const usuario = ref(null);
let cargando = null;

export function useSesion() {
  // Pregunta al backend "¿quién soy?". Si la cookie no existe o venció, responde 401
  // (verás ese 401 en la consola de Chrome: es normal cuando no has iniciado sesión).
  function cargar() {
    cargando ??= api('/auth/yo')
      .then((u) => (usuario.value = u))
      .catch(() => (usuario.value = null));
    return cargando;
  }

  async function entrar(email, password) {
    usuario.value = await api('/auth/login', { method: 'POST', body: { email, password } });
  }

  async function registrarse(email, password, idioma) {
    usuario.value = await api('/auth/registro', { method: 'POST', body: { email, password, idioma } });
  }

  async function salir() {
    await api('/auth/logout', { method: 'POST' });
    usuario.value = null;
  }

  return { usuario, haySesion: computed(() => usuario.value !== null), cargar, entrar, registrarse, salir };
}
