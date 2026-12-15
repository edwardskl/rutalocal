// Subida de fotos a S3 con URLs prefirmadas (Fase 8).
//
// Flujo:
//  1. El navegador le pide a NUESTRO servidor permiso para subir una foto.
//  2. El servidor (que sí tiene las llaves de AWS) firma una URL temporal (5 minutos).
//  3. El navegador sube la foto DIRECTO a S3 con esa URL (PUT). La foto no pasa por nuestro servidor.
//
// Las llaves de AWS se leen solas de AWS_ACCESS_KEY_ID y AWS_SECRET_ACCESS_KEY.
// En EC2 es mejor no usar llaves: asígnale a la instancia un "IAM Role" con permiso al bucket.
import { randomUUID } from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config.js';
import { ErrorHttp } from '../errores.js';

const EXTENSIONES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
let cliente;

export async function crearUrlSubida(negocioId, tipoContenido) {
  if (!config.s3.bucket) throw new ErrorHttp(503, 'Subida de fotos no configurada: falta S3_BUCKET en el .env');
  const extension = EXTENSIONES[tipoContenido];
  if (!extension) throw new ErrorHttp(400, 'Solo se permiten imágenes JPG, PNG o WEBP');

  cliente ??= new S3Client({ region: config.s3.region });
  const clave = `negocios/${negocioId}/${randomUUID()}.${extension}`;
  const comando = new PutObjectCommand({ Bucket: config.s3.bucket, Key: clave, ContentType: tipoContenido });

  return {
    urlSubida: await getSignedUrl(cliente, comando, { expiresIn: 300 }),
    urlPublica: `https://${config.s3.bucket}.s3.${config.s3.region}.amazonaws.com/${clave}`,
  };
}
