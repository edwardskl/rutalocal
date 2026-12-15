<script setup>
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { api } from '../api.js';
import MapaNegocios from '../components/MapaNegocios.vue';

const { t } = useI18n();
const CATEGORIAS = ['cafe', 'restaurante', 'tienda', 'servicios', 'otro'];

const negocios = ref([]);
const categoria = ref('');
const cargando = ref(true);
const error = ref('');
const modoCerca = ref(false);
const mapa = ref(null);

async function cargar() {
  cargando.value = true;
  error.value = '';
  modoCerca.value = false;
  try {
    negocios.value = await api(`/negocios${categoria.value ? `?categoria=${categoria.value}` : ''}`);
  } catch (e) {
    error.value = e.message;
  } finally {
    cargando.value = false;
  }
}

// Pide la ubicación al navegador (te saldrá un permiso) y busca negocios a menos de 5 km
function buscarCerca() {
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      negocios.value = await api(`/negocios/cerca?lat=${coords.latitude}&lng=${coords.longitude}&km=5`);
      modoCerca.value = true;
      mapa.value.volarA(coords.latitude, coords.longitude);
    },
    () => (error.value = t('mapa.sinUbicacion')),
  );
}

onMounted(cargar);
watch(categoria, cargar);
</script>

<template>
  <div class="mapa-layout">
    <aside class="panel">
      <h1>{{ t('mapa.titulo') }}</h1>
      <div class="filtros">
        <select v-model="categoria">
          <option value="">{{ t('categorias.todas') }}</option>
          <option v-for="c in CATEGORIAS" :key="c" :value="c">{{ t(`categorias.${c}`) }}</option>
        </select>
        <button v-if="!modoCerca" @click="buscarCerca">📍 {{ t('mapa.cercaDeMi') }}</button>
        <button v-else @click="cargar">{{ t('mapa.verTodos') }}</button>
      </div>

      <p v-if="cargando">{{ t('general.cargando') }}</p>
      <p v-else-if="error" class="error">{{ t('general.error', { mensaje: error }) }}</p>
      <p v-else-if="negocios.length === 0">{{ t('mapa.sinResultados') }}</p>

      <ul class="lista">
        <li v-for="n in negocios" :key="n.id" :class="{ destacado: n.destacado }" @click="mapa.volarA(n.lat, n.lng, 16)">
          <img v-if="n.foto_url" :src="n.foto_url" alt="" />
          <div>
            <RouterLink :to="`/negocio/${n.id}`">{{ n.nombre }}</RouterLink>
            <span v-if="n.destacado" class="insignia">⭐ {{ t('mapa.destacado') }}</span>
            <small>
              {{ t(`categorias.${n.categoria}`) }}
              <template v-if="n.distancia_km !== undefined"> · {{ t('mapa.distancia', { km: n.distancia_km }) }}</template>
            </small>
          </div>
        </li>
      </ul>
    </aside>

    <MapaNegocios ref="mapa" :negocios="negocios" />
  </div>
</template>
