<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { api } from '../api.js';
import { useSesion } from '../sesion.js';
import MapaNegocios from '../components/MapaNegocios.vue';

const props = defineProps({ id: { type: String, required: true } });
const { t, locale } = useI18n();
const { haySesion } = useSesion();

const negocio = ref(null);
const noExiste = ref(false);
const resenas = ref(null);
const resenasError = ref('');
const nueva = ref({ estrellas: 5, texto: '' });
const errorResena = ref('');

async function cargarResenas() {
  try {
    resenas.value = await api(`/negocios/${props.id}/resenas`);
  } catch (e) {
    resenasError.value = e.status === 503 ? t('negocio.resenasNoDisponibles') : e.message;
  }
}

async function publicar() {
  errorResena.value = '';
  try {
    await api(`/negocios/${props.id}/resenas`, { method: 'POST', body: nueva.value });
    nueva.value = { estrellas: 5, texto: '' };
    await cargarResenas();
  } catch (e) {
    errorResena.value = e.message;
  }
}

const fecha = (valor) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(valor));

onMounted(async () => {
  try {
    negocio.value = await api(`/negocios/${props.id}`);
    cargarResenas();
  } catch (e) {
    if (e.status === 404) noExiste.value = true;
    else throw e;
  }
});
</script>

<template>
  <section class="contenido">
    <p v-if="noExiste">{{ t('negocio.noEncontrado') }} <RouterLink to="/">{{ t('general.volver') }}</RouterLink></p>
    <p v-else-if="!negocio">{{ t('general.cargando') }}</p>

    <article v-else class="detalle">
      <img v-if="negocio.foto_url" :src="negocio.foto_url" :alt="negocio.nombre" class="foto" />
      <h1>
        {{ negocio.nombre }}
        <span v-if="negocio.destacado" class="insignia">⭐ {{ t('mapa.destacado') }}</span>
      </h1>
      <p><small>{{ t(`categorias.${negocio.categoria}`) }}</small></p>
      <p>{{ negocio.descripcion }}</p>
      <MapaNegocios :negocios="[negocio]" :centro="[negocio.lng, negocio.lat]" :zoom="15" class="mapa-chico" />

      <h2>{{ t('negocio.resenas') }}</h2>
      <p v-if="resenasError" class="aviso">{{ resenasError }}</p>
      <template v-else-if="resenas">
        <p v-if="resenas.total === 0">{{ t('negocio.sinResenas') }}</p>
        <p v-else>⭐ {{ t('negocio.promedio', { promedio: resenas.promedio, total: resenas.total }) }}</p>
        <ul class="resenas">
          <li v-for="r in resenas.resenas" :key="r._id">
            <strong>{{ '★'.repeat(r.estrellas) }}{{ '☆'.repeat(5 - r.estrellas) }}</strong>
            {{ r.autor }} · <small>{{ fecha(r.creadaEn) }}</small>
            <p>{{ r.texto }}</p>
          </li>
        </ul>

        <form v-if="haySesion" class="formulario" @submit.prevent="publicar">
          <h3>{{ t('negocio.escribirResena') }}</h3>
          <label>
            {{ t('negocio.estrellas') }}
            <select v-model.number="nueva.estrellas">
              <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
            </select>
          </label>
          <label>
            {{ t('negocio.comentario') }}
            <textarea v-model="nueva.texto" maxlength="1000" rows="3"></textarea>
          </label>
          <p v-if="errorResena" class="error">{{ errorResena }}</p>
          <button type="submit">{{ t('negocio.publicar') }}</button>
        </form>
        <p v-else><RouterLink to="/login">{{ t('negocio.iniciaSesionParaResenar') }}</RouterLink></p>
      </template>
    </article>
  </section>
</template>
