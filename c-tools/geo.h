/*
 * geo.h: "header" (cabecera). Declara QUÉ funciones existen, sin decir CÓMO funcionan.
 * La implementación está en geo.c. Cualquier .c que haga #include "geo.h" puede usarlas.
 *
 * El #ifndef evita que el archivo se incluya dos veces (se llama "include guard").
 */
#ifndef GEO_H
#define GEO_H

#define RADIO_TIERRA_KM 6371.0

/* Distancia en km entre dos puntos (lat/lng en grados) */
double haversine(double lat1, double lng1, double lat2, double lng2);

#endif
