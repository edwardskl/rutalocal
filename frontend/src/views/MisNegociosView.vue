<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { api } from '../api.js';
import MapaNegocios from '../components/MapaNegocios.vue';

const { t, locale } = useI18n();
const route = useRoute();
const CATEGORIAS = ['cafe', 'restaurante', 'tienda', 'servicios', 'otro'];
const vacio = () => ({ nombre: '', categoria: 'otro', descripcion: '', lat: null, lng: null });

const negocios = ref([]);
const form = ref(vacio());
const editandoId = ref(null); // null = creando uno nuevo
const error = ref('');
const subiendoId = ref(null);
const pago = route.query.pago; // ?pago=ok o ?pago=cancelado (cuando Stripe nos regresa)

async function cargar() {
  negocios.value = await api('/negocios/mios');
}

function elegirUbicacion({ lat, lng }) {
  form.value.lat = Math.round(lat * 1e6) / 1e6;
  form.value.lng = Math.round(lng * 1e6) / 1e6;
}

function editar(n) {
  editandoId.value = n.id;
  form.value = { nombre: n.nombre, categoria: n.categoria, descripcion: n.descripcion, lat: n.lat, lng: n.lng };
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelar() {
  editandoId.value = null;
  form.value = vacio();
}

async function guardar() {
  error.value = '';
  try {
    if (editandoId.value) {
      await api(`/negocios/${editandoId.value}`, { method: 'PUT', body: form.value });
    } else {
      await api('/negocios', { method: 'POST', body: form.value });
    }
    cancelar();
    await cargar();
  } catch (e) {
    error.value = e.message;
  }
}

async function borrar(n) {
  if (!confirm(t('misNegocios.confirmarBorrar'))) return;
  try {
    await api(`/negocios/${n.id}`, { method: 'DELETE' });
    await cargar();
  } catch (e) {
    error.value = `${e.status}: ${e.message}`; // hasta que hagas el ejercicio, verás "501: Todavía no implementado"
  }
}

// Stripe: pedimos la URL de pago al backend y mandamos al navegador para allá
async function destacar(n) {
  try {
    const { url } = await api(`/pagos/destacar/${n.id}`, { method: 'POST' });
    window.location.href = url;
  } catch (e) {
    error.value = e.message;
  }
}

// S3: 1) pedimos una URL prefirmada, 2) subimos el archivo DIRECTO a S3, 3) guardamos la URL en el negocio
async function subirFoto(n, evento) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  subiendoId.value = n.id;
  error.value = '';
  try {
    const { urlSubida, urlPublica } = await api('/subidas/foto', {
      method: 'POST',
      body: { negocioId: n.id, tipoContenido: archivo.type },
    });
    const r = await fetch(urlSubida, { method: 'PUT', body: archivo, headers: { 'Content-Type': archivo.type } });
    if (!r.ok) throw new Error(`S3 respondió ${r.status} (¿configuraste CORS en el bucket?)`);
    await api(`/negocios/${n.id}`, { method: 'PUT', body: { foto_url: urlPublica } });
    await cargar();
  } catch (e) {
    error.value = e.message;
  } finally {
    subiendoId.value = null;
    evento.target.value = '';
  }
}

const fecha = (valor) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }).format(new Date(valor));

onMounted(cargar);
</script>

<template>
  <section class="contenido">
    <h1>{{ t('misNegocios.titulo') }}</h1>
    <p v-if="pago === 'ok'" class="exito">{{ t('misNegocios.pagoOk') }}</p>
    <p v-if="pago === 'cancelado'" class="aviso">{{ t('misNegocios.pagoCancelado') }}</p>
    <p v-if="error" class="error">{{ t('general.error', { mensaje: error }) }}</p>

    <div class="dos-columnas">
      <form class="formulario" @submit.prevent="guardar">
        <h2>{{ editandoId ? t('misNegocios.editar') : t('misNegocios.nuevo') }}</h2>
        <label>{{ t('misNegocios.nombre') }} <input v-model="form.nombre" required minlength="2" maxlength="100" /></label>
        <label>
          {{ t('misNegocios.categoria') }}
          <select v-model="form.categoria">
            <option v-for="c in CATEGORIAS" :key="c" :value="c">{{ t(`categorias.${c}`) }}</option>
          </select>
        </label>
        <label>
          {{ t('misNegocios.descripcion') }}
          <textarea v-model="form.descripcion" maxlength="500" rows="3"></textarea>
        </label>
        <p>
          {{ t('misNegocios.ubicacion') }}:
          <strong v-if="form.lat !== null">{{ form.lat }}, {{ form.lng }}</strong>
          <small v-else>{{ t('misNegocios.clicEnMapa') }}</small>
        </p>
        <div class="acciones">
          <button type="submit" :disabled="form.lat === null">{{ t('misNegocios.guardar') }}</button>
          <button v-if="editandoId" type="button" class="secundario" @click="cancelar">{{ t('misNegocios.cancelar') }}</button>
        </div>
      </form>

      <MapaNegocios
        :negocios="negocios"
        :seleccion="form.lat !== null ? { lat: form.lat, lng: form.lng } : null"
        class="mapa-chico"
        @elegir="elegirUbicacion"
      />
    </div>

    <p v-if="negocios.length === 0">{{ t('misNegocios.vacio') }}</p>
    <ul class="tarjetas">
      <li v-for="n in negocios" :key="n.id">
        <img v-if="n.foto_url" :src="n.foto_url" alt="" />
        <h3>
          <RouterLink :to="`/negocio/${n.id}`">{{ n.nombre }}</RouterLink>
        </h3>
        <small>{{ t('misNegocios.visitas', n.visitas_semana) }}</small>
        <p v-if="n.destacado" class="insignia">⭐ {{ t('misNegocios.destacadoHasta', { fecha: fecha(n.destacado_hasta) }) }}</p>
        <div class="acciones">
          <button class="secundario" @click="editar(n)">{{ t('misNegocios.editar') }}</button>
          <button @click="destacar(n)">⭐ {{ t('misNegocios.destacar') }}</button>
          <label class="boton secundario">
            {{ subiendoId === n.id ? t('misNegocios.subiendo') : t('misNegocios.subirFoto') }}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden @change="subirFoto(n, $event)" />
          </label>
          <button class="peligro" @click="borrar(n)">{{ t('misNegocios.borrar') }}</button>
        </div>
      </li>
    </ul>
  </section>
</template>
