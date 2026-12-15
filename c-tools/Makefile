# Makefile: recetas para compilar. "make" compila todo, "make test" prueba, "make clean" borra.
# OJO: las líneas de los comandos DEBEN empezar con TAB, no con espacios.
CC = gcc
CFLAGS = -Wall -Wextra -g -O2
PROGRAMAS = haversine cercanos logs

all: $(PROGRAMAS)

haversine: haversine.c geo.c geo.h
	$(CC) $(CFLAGS) -o $@ haversine.c geo.c -lm

cercanos: cercanos.c geo.c geo.h
	$(CC) $(CFLAGS) -o $@ cercanos.c geo.c -lm

logs: logs.c
	$(CC) $(CFLAGS) -o $@ logs.c

test: all
	@resultado=$$(./haversine 0 0 0 1); \
	if [ "$$resultado" = "111.195" ]; then echo "✔ haversine OK"; \
	else echo "✖ haversine: esperado 111.195, obtenido $$resultado"; exit 1; fi
	@primero=$$(./cercanos datos/negocios.csv 19.4326 -99.1332 1); \
	case "$$primero" in *"Café de Edward"*) echo "✔ cercanos OK";; \
	*) echo "✖ cercanos: $$primero"; exit 1;; esac
	@printf '2026-12-14T00:00:00Z GET / 200 5ms\nbasura\n2026-12-14T00:00:01Z GET /x 404 3ms\n' | ./logs | grep -q "analizadas: 2" \
	&& echo "✔ logs lee el formato (el reporte es tu ejercicio)"

valgrind: cercanos
	valgrind --leak-check=full --error-exitcode=1 ./cercanos datos/negocios.csv 19.43 -99.13

clean:
	rm -f $(PROGRAMAS)

.PHONY: all test valgrind clean