<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useSesion } from '../sesion.js';

const { t, locale } = useI18n();
const router = useRouter();
const { registrarse } = useSesion();

const email = ref('');
const password = ref('');
const idioma = ref(locale.value);
const error = ref('');
const enviando = ref(false);

async function enviar() {
  error.value = '';
  enviando.value = true;
  try {
    await registrarse(email.value, password.value, idioma.value);
    router.push('/mis-negocios');
  } catch (e) {
    error.value = e.message; // ej. 409 "Ese correo ya está registrado"
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <section class="contenido angosto">
    <h1>{{ t('auth.crearCuenta') }}</h1>
    <form class="formulario" @submit.prevent="enviar">
      <label>{{ t('auth.correo') }} <input v-model="email" type="email" required autocomplete="email" /></label>
      <label>
        {{ t('auth.password') }}
        <input v-model="password" type="password" required minlength="8" autocomplete="new-password" />
        <small>{{ t('auth.minimoPassword') }}</small>
      </label>
      <label>
        {{ t('auth.idioma') }}
        <select v-model="idioma">
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" :disabled="enviando">{{ t('auth.crearCuenta') }}</button>
    </form>
    <p>{{ t('auth.yaTienesCuenta') }} <RouterLink to="/login">{{ t('auth.entrar') }}</RouterLink></p>
  </section>
</template>
