CC = gcc
CFLAGS = -Wall -Wextra -g -O2

haversine: haversine.c
	$(CC) $(CFLAGS) -o $@ $< -lm

test: haversine
	@resultado=$$(./haversine 0 0 0 1); \
	if [ "$$resultado" = "111.195" ]; then echo "✔ haversine OK"; \
	else echo "✖ esperado 111.195, obtenido $$resultado"; exit 1; fi

clean:
	rm -f haversine
