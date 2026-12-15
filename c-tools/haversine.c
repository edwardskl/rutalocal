/*
 * haversine: calcula la distancia en km entre dos coordenadas.
 *
 * Compilar:  make haversine
 * Usar:      ./haversine 19.4326 -99.1332 19.4270 -99.1677
 */
#include <stdio.h>
#include <stdlib.h>
#include "geo.h"

int main(int argc, char *argv[]) {
    /* argc = cuántos argumentos hay (incluyendo el nombre del programa); argv = los argumentos como texto */
    if (argc != 5) {
        fprintf(stderr, "Uso: %s lat1 lng1 lat2 lng2\n", argv[0]);
        return 1; /* código de salida != 0 significa error (igual que en Bash: echo $?) */
    }
    double lat1 = atof(argv[1]), lng1 = atof(argv[2]);
    double lat2 = atof(argv[3]), lng2 = atof(argv[4]);
    printf("%.3f\n", haversine(lat1, lng1, lat2, lng2));
    return 0;
}
