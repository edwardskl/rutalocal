// Tema claro/oscuro guardado en localStorage.
// localStorage está bien para preferencias que no son secretas: cualquier JS de la página puede leerlo.
// Ábrelo en Chrome DevTools → Application → Local Storage. Compáralo con Cookies (ahí está "sesion").
const CLAVE = 'tema';

export function temaActual() {
  return localStorage.getItem(CLAVE) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
}

export function aplicarTemaGuardado() {
  document.documentElement.dataset.tema = temaActual();
}

export function alternarTema() {
  const nuevo = temaActual() === 'oscuro' ? 'claro' : 'oscuro';
  localStorage.setItem(CLAVE, nuevo);
  document.documentElement.dataset.tema = nuevo;
  return nuevo;
}
