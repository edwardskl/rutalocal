// Panel de administración hecho con HTMX (Fase 3).
//
// Diferencia clave con Vue/React:
//   - En el frontend Vue, el servidor manda JSON y el navegador arma el HTML con JavaScript.
//   - Con HTMX, el servidor manda HTML ya armado, y HTMX lo pega en la página.
//     No escribimos ni una línea de JS: solo atributos hx-get, hx-delete, hx-target...
//
// Abre http://localhost:3000/admin (necesitas un usuario admin: npm run crear-admin -- tu@correo.com)
import { Router } from 'express';
import * as db from '../db.js';
import { invalidarCacheNegocios } from './negocios.js';

export const adminRouter = Router();

// Escapar HTML: si un negocio se llama <script>alert(1)</script>, que se vea como texto y no se ejecute.
// Esto previene ataques XSS. Vue lo hace solo; aquí lo hacemos a mano porque armamos HTML con strings.
const esc = (texto) =>
  String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

adminRouter.use((req, res, next) => {
  if (!req.usuario) return res.status(401).send(pagina('<p>Inicia sesión primero en <a href="/login">/login</a>.</p>'));
  if (req.usuario.rol !== 'admin') return res.status(403).send(pagina('<p>Tu usuario no es administrador.</p>'));
  next();
});

function fila(n) {
  return `<tr>
    <td>${n.id}</td>
    <td>${esc(n.nombre)}</td>
    <td>${esc(n.categoria)}</td>
    <td>${esc(n.email ?? '(sin dueño)')}</td>
    <td>${n.destacado ? '⭐' : ''}</td>
    <td><button hx-delete="/admin/negocios/${n.id}" hx-confirm="¿Borrar &quot;${esc(n.nombre)}&quot;?"
          hx-target="closest tr" hx-swap="outerHTML swap:300ms">Borrar</button></td>
  </tr>`;
}

async function filas(busqueda) {
  const { rows } = await db.query(
    `SELECT n.id, n.nombre, n.categoria, u.email, COALESCE(n.destacado_hasta > now(), false) AS destacado
     FROM negocios n LEFT JOIN usuarios u ON u.id = n.usuario_id
     WHERE n.nombre ILIKE $1
     ORDER BY n.id`,
    [`%${busqueda ?? ''}%`],
  );
  return rows.map(fila).join('') || '<tr><td colspan="6">Sin resultados</td></tr>';
}

function pagina(contenido) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin · RutaLocal</title>
  <script src="https://unpkg.com/htmx.org@2.0.4"></script>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #ddd; }
    input { padding: .5rem; width: 100%; margin-bottom: 1rem; box-sizing: border-box; }
    tr.htmx-swapping { opacity: 0; transition: opacity .3s; }
    .htmx-indicator { opacity: 0; } .htmx-request .htmx-indicator { opacity: 1; }
  </style>
</head>
<body>${contenido}</body>
</html>`;
}

// GET /admin: la página completa
adminRouter.get('/', async (req, res) => {
  res.send(
    pagina(`
    <h1>Panel de administración</h1>
    <p><a href="/">← Volver al mapa</a></p>
    <!-- Cada vez que escribes (con 300 ms de pausa), HTMX pide /admin/filas?q=... y reemplaza el <tbody> -->
    <input type="search" name="q" placeholder="Buscar negocio..."
           hx-get="/admin/filas" hx-trigger="input changed delay:300ms, search"
           hx-target="#filas" hx-indicator="#cargando">
    <span id="cargando" class="htmx-indicator">Buscando…</span>
    <table>
      <thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Dueño</th><th>Dest.</th><th></th></tr></thead>
      <tbody id="filas">${await filas('')}</tbody>
    </table>`),
  );
});

// GET /admin/filas?q=...: solo un pedazo de HTML (las filas), no la página entera
adminRouter.get('/filas', async (req, res) => {
  res.send(await filas(req.query.q));
});

// DELETE /admin/negocios/:id → devolvemos vacío y HTMX reemplaza la fila por "nada" (la quita)
adminRouter.delete('/negocios/:id', async (req, res) => {
  await db.query('DELETE FROM negocios WHERE id = $1', [Number(req.params.id) || 0]);
  invalidarCacheNegocios();
  res.send('');
});
