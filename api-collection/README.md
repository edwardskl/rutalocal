# Colección de API (Postman / Bruno)

Guarda aquí tu colección de Bruno (los archivos `.bru` son texto plano y se versionan con Git).

Peticiones para empezar:
- `GET  http://localhost:3000/health`           → 200
- `GET  http://localhost:3000/api/negocios`     → 200
- `GET  http://localhost:3000/api/negocios/999` → 404
- `POST http://localhost:3000/api/negocios` con body `{"nombre":"Panadería Sol","lat":19.43,"lng":-99.13}` → 201
- `POST` con body `{}` → 400

Usa un "environment" de Bruno con la variable `baseUrl` para cambiar entre local, staging y producción.
