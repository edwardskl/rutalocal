// Un error que ya sabe qué código HTTP debe responder.
// Si lo lanzas (throw) dentro de una ruta, el manejador de errores de app.js lo convierte en JSON.
export class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}
