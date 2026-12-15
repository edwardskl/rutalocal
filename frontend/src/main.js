import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router.js';
import { i18n } from './i18n.js';
import { aplicarTemaGuardado } from './tema.js';
import './estilos.css';

aplicarTemaGuardado();
createApp(App).use(router).use(i18n).mount('#app');
