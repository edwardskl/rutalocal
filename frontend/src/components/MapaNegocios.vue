<script setup>
// Mapa con MapLibre. Los "tiles" (imágenes del mapa) vienen gratis de OpenFreeMap.
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const props = defineProps({
  negocios: { type: Array, default: () => [] },
  centro: { type: Array, default: () => [-99.1332, 19.4326] }, // [lng, lat]: ¡MapLibre usa lng primero!
  zoom: { type: Number, default: 12 },
  seleccion: { type: Object, default: null }, // { lat, lng } para marcar un punto elegido
});
const emit = defineEmits(['elegir']);

const router = useRouter();
const { t } = useI18n();
const contenedor = ref(null);
let mapa;
let marcadores = [];
let marcadorSeleccion;

onMounted(() => {
  mapa = new maplibregl.Map({
    container: contenedor.value,
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: props.centro,
    zoom: props.zoom,
  });
  mapa.addControl(new maplibregl.NavigationControl());
  mapa.on('click', (e) => emit('elegir', { lat: e.lngLat.lat, lng: e.lngLat.lng }));
  dibujarNegocios();
  dibujarSeleccion();
});

onBeforeUnmount(() => mapa?.remove()); // libera memoria al salir de la página

watch(() => props.negocios, dibujarNegocios);
watch(() => props.seleccion, dibujarSeleccion);

function dibujarNegocios() {
  if (!mapa) return;
  marcadores.forEach((m) => m.remove());
  marcadores = props.negocios.map((n) =>
    new maplibregl.Marker({ color: n.destacado ? '#f59e0b' : '#2563eb', scale: n.destacado ? 1.25 : 1 })
      .setLngLat([n.lng, n.lat])
      .setPopup(new maplibregl.Popup({ offset: 25 }).setDOMContent(crearPopup(n)))
      .addTo(mapa),
  );
}

function dibujarSeleccion() {
  if (!mapa) return;
  marcadorSeleccion?.remove();
  if (props.seleccion) {
    marcadorSeleccion = new maplibregl.Marker({ color: '#dc2626' })
      .setLngLat([props.seleccion.lng, props.seleccion.lat])
      .addTo(mapa);
  }
}

// Usamos textContent (no innerHTML): si un negocio se llama "<img onerror=...>" se muestra como texto
// y no se ejecuta. Así evitamos XSS.
function crearPopup(n) {
  const div = document.createElement('div');
  const titulo = document.createElement('strong');
  titulo.textContent = (n.destacado ? '⭐ ' : '') + n.nombre;
  const enlace = document.createElement('a');
  enlace.href = `/negocio/${n.id}`;
  enlace.textContent = t('mapa.verDetalle');
  enlace.addEventListener('click', (e) => {
    e.preventDefault();
    router.push(`/negocio/${n.id}`);
  });
  div.append(titulo, document.createElement('br'), enlace);
  return div;
}

function volarA(lat, lng, zoom = 14) {
  mapa?.flyTo({ center: [lng, lat], zoom });
}

defineExpose({ volarA });
</script>

<template>
  <div ref="contenedor" class="mapa"></div>
</template>
