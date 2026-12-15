// Envío de correos con Gmail (Fase 6).
// Gmail necesita una "App Password" (contraseña de aplicación), NO tu contraseña normal:
// Cuenta de Google → Seguridad → Verificación en 2 pasos → Contraseñas de aplicaciones.
//
// Si no configuras SMTP_USER/SMTP_PASS, los correos solo se imprimen en la consola.
import nodemailer from 'nodemailer';
import { config } from '../config.js';

let transporte;
let simulado = false;

function obtenerTransporte() {
  if (transporte) return transporte;
  if (config.smtp.usuario && config.smtp.password) {
    transporte = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: config.smtp.usuario, pass: config.smtp.password },
    });
  } else {
    transporte = nodemailer.createTransport({ jsonTransport: true }); // no envía nada
    simulado = true;
  }
  return transporte;
}

export async function enviarCorreo({ para, asunto, texto }) {
  const info = await obtenerTransporte().sendMail({
    from: `RutaLocal <${config.smtp.usuario ?? 'no-responder@rutalocal.local'}>`,
    to: para,
    subject: asunto,
    text: texto,
  });
  if (simulado) {
    console.log(`📧 [correo simulado] para: ${para} | asunto: ${asunto}`);
  }
  return info;
}
