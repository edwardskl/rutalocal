// npm run crear-admin -- correo@ejemplo.com
// Convierte a un usuario ya registrado en administrador (para entrar a /admin).
import * as db from '../db.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Uso: npm run crear-admin -- correo@ejemplo.com');
  process.exit(1);
}

const { rowCount } = await db.query(`UPDATE usuarios SET rol = 'admin' WHERE email = $1`, [email]);
await db.cerrar();

if (rowCount === 0) {
  console.error(`No existe un usuario con el correo ${email}. Regístrate primero en la app.`);
  process.exit(1);
}
console.log(`✔ ${email} ahora es admin. Cierra sesión y vuelve a entrar para que se aplique.`);
