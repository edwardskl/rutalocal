/* Implementación de las funciones declaradas en geo.h. Compárala con backend/src/geo.js */
#include <math.h>
#include "geo.h"

/* "static": esta función solo se ve dentro de este archivo (es privada) */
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
