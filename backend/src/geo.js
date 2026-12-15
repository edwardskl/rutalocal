// La misma fórmula de c-tools/haversine.c, pero en JavaScript.
// Compara las dos versiones: la lógica es idéntica, cambia la sintaxis.
const RADIO_TIERRA_KM = 6371;
const aRadianes = (grados) => (grados * Math.PI) / 180;

export function haversine(lat1, lng1, lat2, lng2) {
  const dlat = aRadianes(lat2 - lat1);
  const dlng = aRadianes(lng2 - lng1);
  const a =
    Math.sin(dlat / 2) ** 2 +
    Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dlng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
