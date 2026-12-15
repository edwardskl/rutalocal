// Traducciones (i18n). Los textos viven en locales/es.json y locales/en.json.
// En los componentes se usan así:  {{ t('mapa.titulo') }}
import { createI18n } from 'vue-i18n';
import es from './locales/es.json';
import en from './locales/en.json';

export const IDIOMAS = ['es', 'en'];

const guardado = localStorage.getItem('idioma');
const delNavegador = navigator.language.startsWith('en') ? 'en' : 'es';
const inicial = IDIOMAS.includes(guardado) ? guardado : delNavegador;
document.documentElement.lang = inicial;

export const i18n = createI18n({
  legacy: false, // usar la API moderna (useI18n) de Vue 3
  locale: inicial,
  fallbackLocale: 'es', // si falta un texto en inglés, se muestra en español
  messages: { es, en },
});

export function cambiarIdioma(idioma) {
  i18n.global.locale.value = idioma;
  localStorage.setItem('idioma', idioma);
  document.documentElement.lang = idioma;
}
