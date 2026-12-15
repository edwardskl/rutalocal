# Herramientas en C

Programas pequeños, conectados con RutaLocal, para aprender C.

## Cómo compilar en Windows

C se compila a un programa nativo, y necesitas un compilador (`gcc`). La opción más sencilla en Windows es **WSL** (Linux dentro de Windows):

1. Abre PowerShell como administrador y corre `wsl --install`. Reinicia.
2. Abre "Ubuntu" desde el menú Inicio y corre `sudo apt update && sudo apt install -y build-essential gdb valgrind`.
3. Tu proyecto está en `/mnt/c/Users/TU_USUARIO/Downloads/rutalocal/c-tools`.
4. `make test`

Bonus: así también practicas Linux, que es lo que tendrás en el servidor EC2.

Mientras tanto, GitHub Actions compila y prueba estos programas en cada Pull Request (job `c-tools`).

## Programas

| Archivo | Qué hace | Qué practicas |
|---|---|---|
| `geo.h` / `geo.c` | La fórmula de distancia | Headers, separar código en archivos, `static` |
| `haversine.c` | Distancia entre dos puntos | `argc/argv`, `atof`, códigos de salida |
| `cercanos.c` | Los N negocios más cercanos de un CSV | `struct`, `fopen/fgets/sscanf`, `malloc/realloc/free`, `qsort`, punteros a función |
| `logs.c` | Reporte de los logs del servidor | `stdin`, arreglos, `sscanf` (**incompleto, es tu reto**) |

```bash
make test
./haversine 19.4326 -99.1332 19.4270 -99.1677
./cercanos datos/negocios.csv 19.4326 -99.1332 3
make valgrind        # revisa fugas de memoria en cercanos
```

## Lo que te toca

- [ ] **Punteros:** crea `punteros.c` con una función `void intercambiar(int *a, int *b)`. Imprime las direcciones con `printf("%p", (void *)&x)`. Agrégalo al `Makefile`.
- [ ] **Depurador:** `gdb ./cercanos`, luego `break comparar_por_distancia`, `run datos/negocios.csv 19.43 -99.13`, `print x->nombre`, `next`, `continue`. Compilamos con `-g` justamente para esto.
- [ ] **Romper a propósito:** en `cercanos.c` borra el `free(negocios)` y corre `make valgrind`. Lee el reporte de la fuga y vuelve a ponerlo.
- [ ] **Reto final:** completa el reporte de `logs.c` (las instrucciones están en el código).
- [ ] **Integración (opcional):** en el backend, crea una ruta que use `child_process.execFile('./c-tools/cercanos', [...])` y compara su velocidad con la versión en JavaScript de `/api/negocios/cerca`.
