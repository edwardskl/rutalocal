import { createRouter, createWebHistory } from 'vue-router';
import { useSesion } from './sesion.js';

// import() dinámico: Vite separa cada página en su propio archivo .js y solo lo descarga
// cuando visitas esa página (code splitting). Míralo en DevTools → Network.
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./views/MapaView.vue') },
    { path: '/negocio/:id', component: () => import('./views/NegocioView.vue'), props: true },
    { path: '/login', component: () => import('./views/LoginView.vue') },
    { path: '/registro', component: () => import('./views/RegistroView.vue') },
    { path: '/mis-negocios', component: () => import('./views/MisNegociosView.vue'), meta: { requiereSesion: true } },
    { path: '/:ruta(.*)*', component: () => import('./views/NoEncontradaView.vue') },
  ],
});

// "Guardia" de navegación: antes de entrar a una página protegida, verificamos la sesión
router.beforeEach(async (destino) => {
  if (!destino.meta.requiereSesion) return true;
  const { cargar, haySesion } = useSesion();
  await cargar();
  if (!haySesion.value) return { path: '/login', query: { siguiente: destino.fullPath } };
  return true;
});
