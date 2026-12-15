<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useSesion } from '../sesion.js';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { entrar } = useSesion();

const email = ref('');
const password = ref('');
const error = ref('');
const enviando = ref(false);

async function enviar() {
  error.value = '';
  enviando.value = true;
  try {
    await entrar(email.value, password.value);
    router.push(route.query.siguiente || '/mis-negocios');
  } catch (e) {
    error.value = e.message; // ej. 401 "Correo o contraseña incorrectos"
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <section class="contenido angosto">
    <h1>{{ t('auth.entrar') }}</h1>
    <form class="formulario" @submit.prevent="enviar">
      <label>{{ t('auth.correo') }} <input v-model="email" type="email" required autocomplete="email" /></label>
      <label>
        {{ t('auth.password') }}
        <input v-model="password" type="password" required autocomplete="current-password" />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" :disabled="enviando">{{ t('auth.entrar') }}</button>
    </form>
    <p>{{ t('auth.noTienesCuenta') }} <RouterLink to="/registro">{{ t('nav.registrarse') }}</RouterLink></p>
  </section>
</template>
