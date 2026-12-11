/*
 * haversine: calcula la distancia en km entre dos coordenadas.
 * Lo usarás en RutaLocal para "negocios cerca de mí".
 *
 * Compilar:  make
 * Usar:      ./haversine 19.4326 -99.1332 19.4270 -99.1677
 */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define RADIO_TIERRA_KM 6371.0

static double a_radianes(double grados) {
    return grados * M_PI / 180.0;
}

double haversine(double lat1, double lng1, double lat2, double lng2) {
    double dlat = a_radianes(lat2 - lat1);
    double dlng = a_radianes(lng2 - lng1);
    double a = sin(dlat / 2) * sin(dlat / 2) +
               cos(a_radianes(lat1)) * cos(a_radianes(lat2)) *
               sin(dlng / 2) * sin(dlng / 2);
    return 2 * RADIO_TIERRA_KM * atan2(sqrt(a), sqrt(1 - a));
}

int main(int argc, char *argv[]) {
    if (argc != 5) {
        fprintf(stderr, "Uso: %s lat1 lng1 lat2 lng2\n", argv[0]);
        return 1; /* código de salida != 0 significa error (igual que en Bash) */
    }
    double lat1 = atof(argv[1]), lng1 = atof(argv[2]);
    double lat2 = atof(argv[3]), lng2 = atof(argv[4]);
    printf("%.3f\n", haversine(lat1, lng1, lat2, lng2));
    return 0;
}
