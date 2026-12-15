/*
 * logs: analiza los logs del servidor Express y cuenta peticiones por status code.
 *
 * El backend imprime una línea por petición (ver backend/src/app.js):
 *   2026-12-14T18:00:00.000Z GET /api/negocios 200 12ms
 *
 * Compilar:  make logs
 * Usar:      npm run dev > servidor.log      (en backend/, deja correr un rato y usa la app)
 *            ./logs < ../backend/servidor.log
 *       o en EC2:  docker compose logs app --no-log-prefix | ./logs
 */
#include <stdio.h>

#define MAX_STATUS 600

int main(void) {
    int conteo[MAX_STATUS] = {0}; /* conteo[404] = cuántas respuestas 404 hubo */
    long total = 0;
    long suma_ms = 0;
    int lento_ms = 0;
    char lento_url[256] = "";

    char linea[1024];
    char fecha[64], metodo[16], url[256];
    int status, ms;

    /* stdin: lo que llega por la tubería (|) o por redirección (<) */
    while (fgets(linea, sizeof linea, stdin) != NULL) {
        /* Las líneas que no tengan el formato (ej. "📍 RutaLocal escuchando...") se ignoran */
        if (sscanf(linea, "%63s %15s %255s %d %dms", fecha, metodo, url, &status, &ms) != 5) {
            continue;
        }
        if (status < 100 || status >= MAX_STATUS) {
            continue;
        }
        conteo[status]++;
        total++;
        suma_ms += ms;
        if (ms > lento_ms) {
            lento_ms = ms;
            snprintf(lento_url, sizeof lento_url, "%s %s", metodo, url);
        }
    }

    printf("Peticiones analizadas: %ld\n", total);

    /*
     * EJERCICIO (C, reto final): completa el reporte. Debe imprimir:
     *
     *   1. Cada status code que apareció, con su cantidad y porcentaje:
     *        200:   152  (80.4%)
     *        404:    30  (15.9%)
     *        500:     7  ( 3.7%)
     *      Pista: recorre conteo[] con un for de 100 a MAX_STATUS y salta los que valen 0.
     *      Cuidado: total es long y conteo[i] es int; para el porcentaje usa (double).
     *
     *   2. El tiempo promedio de respuesta en ms (suma_ms / total). ¿Qué pasa si total es 0?
     *
     *   3. La petición más lenta (lento_url y lento_ms ya los calculamos arriba).
     *
     *   4. Bonus: cuántas fueron errores del cliente (4xx) y cuántas del servidor (5xx).
     */

    return 0;
}
