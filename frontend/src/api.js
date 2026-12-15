// Todas las llamadas al backend pasan por aquí.
// No mandamos ningún token a mano: el navegador adjunta la cookie de sesión solo
// (es httpOnly, así que este JavaScript ni siquiera puede leerla).

export class ErrorApi extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

export async function api(ruta, { method = 'GET', body } = {}) {
  const respuesta = await fetch(`/api${ruta}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });

  if (respuesta.status === 204) return null; // 204 No Content: no hay cuerpo que leer
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, datos?.error ?? respuesta.statusText);
  return datos;
}
