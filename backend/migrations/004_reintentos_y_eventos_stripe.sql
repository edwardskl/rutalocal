-- Fase 6: reintentos con espera creciente en la cola de trabajos
ALTER TABLE trabajos
  ADD COLUMN ejecutar_en    TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN ultimo_error   TEXT,
  ADD COLUMN actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now();

-- Índice parcial: solo indexa los trabajos pendientes, que son los que busca el worker
CREATE INDEX trabajos_pendientes_idx ON trabajos (ejecutar_en) WHERE estado = 'pendiente';

-- Fase 7: eventos de Stripe ya procesados (para que los webhooks sean idempotentes)
CREATE TABLE eventos_stripe (
  id           TEXT PRIMARY KEY,          -- el id del evento de Stripe, ej. evt_123
  tipo         TEXT NOT NULL,
  recibido_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
