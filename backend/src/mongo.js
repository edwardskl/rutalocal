// MongoDB para las reseñas (Fase 5).
//
// ¿Por qué Mongo aquí y no Postgres? Las reseñas son documentos independientes y flexibles
// (mañana podrían llevar fotos, respuestas del dueño, reacciones...) y no necesitamos hacer JOINs
// complicados con ellas. Los negocios y usuarios sí tienen relaciones fuertes: esos van en Postgres.
// (En la vida real también podrías guardarlas en Postgres con una columna JSONB. Piensa por qué.)
import mongoose from 'mongoose';
import { config } from './config.js';
import { ErrorHttp } from './errores.js';

// Sin esto, si Mongo está apagado, mongoose se queda esperando en silencio en vez de fallar
mongoose.set('bufferCommands', false);

let conexion;

export async function conectarMongo() {
  if (!config.mongoUrl) throw new ErrorHttp(503, 'Reseñas no disponibles: falta MONGO_URL en el .env');
  conexion ??= mongoose.connect(config.mongoUrl, { serverSelectionTimeoutMS: 3000 }).catch((error) => {
    conexion = undefined;
    console.error('✖ MongoDB:', error.message);
    throw new ErrorHttp(503, 'No se pudo conectar a MongoDB');
  });
  await conexion;
}

export async function desconectarMongo() {
  if (conexion) await mongoose.disconnect();
  conexion = undefined;
}

const esquemaResena = new mongoose.Schema(
  {
    negocioId: { type: Number, required: true, index: true }, // id del negocio en Postgres
    usuarioId: { type: Number, required: true },
    autor: { type: String, required: true },
    estrellas: { type: Number, required: true, min: 1, max: 5 },
    texto: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: { createdAt: 'creadaEn', updatedAt: false } },
);
// Un usuario solo puede dejar una reseña por negocio
esquemaResena.index({ negocioId: 1, usuarioId: 1 }, { unique: true });

export const Resena = mongoose.model('Resena', esquemaResena);
