<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useSesion } from './sesion.js';
import { api } from './api.js';
import { IDIOMAS, cambiarIdioma } from './i18n.js';
import { alternarTema } from './tema.js';

const { t, locale } = useI18n();
const router = useRouter();
const { usuario, haySesion, cargar, salir } = useSesion();

onMounted(cargar);

async function elegirIdioma(evento) {
  const idioma = evento.target.value;
  cambiarIdioma(idioma);
  // Si hay sesión, también lo guardamos en el servidor para que los correos lleguen en ese idioma
  if (haySesion.value) await api('/auth/yo', { method: 'PATCH', body: { idioma } });
}

async function cerrarSesion() {
  await salir();
  router.push('/');
}
</script>

<template>
  <header class="barra">
    <RouterLink to="/" class="logo">📍 RutaLocal</RouterLink>
    <nav>
      <RouterLink to="/">{{ t('nav.mapa') }}</RouterLink>
      <template v-if="haySesion">
        <RouterLink to="/mis-negocios">{{ t('nav.misNegocios') }}</RouterLink>
        <a v-if="usuario.rol === 'admin'" href="/admin">Admin</a>
        <button class="enlace" @click="cerrarSesion">{{ t('nav.salir') }}</button>
      </template>
      <template v-else>
        <RouterLink to="/login">{{ t('nav.entrar') }}</RouterLink>
        <RouterLink to="/registro" class="boton">{{ t('nav.registrarse') }}</RouterLink>
      </template>
      <select :value="locale" aria-label="Idioma / Language" @change="elegirIdioma">
        <option v-for="i in IDIOMAS" :key="i" :value="i">{{ i.toUpperCase() }}</option>
      </select>
      <button class="enlace" :title="t('nav.tema')" @click="alternarTema">🌓</button>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>
