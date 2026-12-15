/*
 * cercanos: lee un CSV de negocios y muestra los N más cercanos a un punto.
 * Practica: structs, archivos (fopen/fgets), memoria dinámica (malloc/realloc/free) y qsort.
 *
 * Compilar:  make cercanos
 * Usar:      ./cercanos datos/negocios.csv 19.4326 -99.1332 5
 * Revisar fugas de memoria:  make valgrind
 */
#include <stdio.h>
#include <stdlib.h>
#include "geo.h"

/* Un struct agrupa varios datos bajo un mismo nombre (como un objeto de JS, pero sin métodos) */
typedef struct {
    char nombre[64]; /* texto de tamaño fijo: máximo 63 letras + el '\0' final */
    double lat;
    double lng;
    double distancia;
} Negocio;

/* qsort necesita una función que compare dos elementos: negativo, 0 o positivo.
 * Recibe punteros "void *" (a cualquier cosa); los convertimos a punteros a Negocio. */
static int comparar_por_distancia(const void *a, const void *b) {
    const Negocio *x = a;
    const Negocio *y = b;
    return (x->distancia > y->distancia) - (x->distancia < y->distancia);
}

int main(int argc, char *argv[]) {
    if (argc < 4) {
        fprintf(stderr, "Uso: %s archivo.csv lat lng [cuantos]\n", argv[0]);
        return 1;
    }
    double lat = atof(argv[2]);
    double lng = atof(argv[3]);
    int cuantos = argc > 4 ? atoi(argv[4]) : 5;

    FILE *archivo = fopen(argv[1], "r");
    if (archivo == NULL) {
        perror(argv[1]); /* imprime por qué falló, ej. "No such file or directory" */
        return 1;
    }

    /* No sabemos cuántos negocios hay: empezamos con espacio para 4 y duplicamos cuando se llene */
    size_t capacidad = 4;
    size_t total = 0;
    Negocio *negocios = malloc(capacidad * sizeof *negocios);
    if (negocios == NULL) {
        fprintf(stderr, "Sin memoria\n");
        fclose(archivo);
        return 1;
    }

    char linea[256];
    fgets(linea, sizeof linea, archivo); /* saltamos el encabezado: nombre,lat,lng */

    while (fgets(linea, sizeof linea, archivo) != NULL) {
        if (total == capacidad) {
            capacidad *= 2;
            /* realloc puede mover los datos a otra dirección de memoria; si falla devuelve NULL
             * y el bloque viejo sigue siendo nuestro (por eso no lo pisamos directamente) */
            Negocio *mas_grande = realloc(negocios, capacidad * sizeof *negocios);
            if (mas_grande == NULL) {
                fprintf(stderr, "Sin memoria\n");
                free(negocios);
                fclose(archivo);
                return 1;
            }
            negocios = mas_grande;
        }

        Negocio *n = &negocios[total]; /* un puntero al siguiente lugar libre */
        /* %63[^,] = lee hasta 63 caracteres que no sean coma (así no nos salimos de nombre[64]) */
        if (sscanf(linea, " %63[^,],%lf,%lf", n->nombre, &n->lat, &n->lng) != 3) {
            fprintf(stderr, "Línea inválida, la ignoro: %s", linea);
            continue;
        }
        n->distancia = haversine(lat, lng, n->lat, n->lng);
        total++;
    }
    fclose(archivo);

    qsort(negocios, total, sizeof *negocios, comparar_por_distancia);

    for (size_t i = 0; i < total && i < (size_t)cuantos; i++) {
        printf("%2zu. %-32s %8.2f km\n", i + 1, negocios[i].nombre, negocios[i].distancia);
    }

    free(negocios); /* todo lo que pides con malloc lo devuelves con free */
    return 0;
}
