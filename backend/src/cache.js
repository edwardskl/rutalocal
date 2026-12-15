// Caché en memoria del servidor (Fase 5).
//
// Guardamos resultados de consultas caras para no repetirlas en cada petición.
// El problema difícil es la INVALIDACIÓN: cuando los datos cambian, hay que borrar
// lo guardado, o la gente verá información vieja.
//
// Limitación importante: esta caché vive en la memoria de UN proceso. Si en producción
// corres 3 copias del servidor, cada una tiene su propia caché y al invalidar en una,
// las otras siguen con datos viejos. Para eso se usa Redis (un buen siguiente paso).
const almacen = new Map(); // clave → { valor, expiraEn }

export async function obtenerOCalcular(clave, ttlMs, calcular) {
  const guardado = almacen.get(clave);
  if (guardado && guardado.expiraEn > Date.now()) return guardado.valor;

  const valor = await calcular();
  almacen.set(clave, { valor, expiraEn: Date.now() + ttlMs });
  return valor;
}

/** Borra todas las entradas cuya clave empiece con el prefijo dado. */
export function invalidar(prefijo) {
  for (const clave of almacen.keys()) {
    if (clave.startsWith(prefijo)) almacen.delete(clave);
  }
}

export function tamano() {
  return almacen.size;
}
