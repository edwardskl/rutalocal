<script setup>
import { useI18n } from 'vue-i18n';
const { t } = useI18n();
</script>

<template>
  <section class="contenido">
    <h1>404</h1>
    <p>{{ t('general.noEncontrada') }}</p>
    <RouterLink to="/">{{ t('general.volver') }}</RouterLink>
  </section>
</template>
