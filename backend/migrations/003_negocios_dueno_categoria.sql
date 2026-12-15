-- Fase 2 y 4: cada negocio tiene un dueño, una categoría, foto, etc.
ALTER TABLE usuarios
  ADD COLUMN rol TEXT NOT NULL DEFAULT 'dueno' CHECK (rol IN ('dueno', 'admin'));

ALTER TABLE negocios
  ADD COLUMN usuario_id      INT REFERENCES usuarios(id) ON DELETE CASCADE,
  ADD COLUMN categoria       TEXT NOT NULL DEFAULT 'otro'
                             CHECK (categoria IN ('cafe', 'restaurante', 'tienda', 'servicios', 'otro')),
  ADD COLUMN descripcion     TEXT NOT NULL DEFAULT '',
  ADD COLUMN foto_url        TEXT,
  ADD COLUMN destacado_hasta TIMESTAMPTZ,          -- Fase 7: se llena cuando pagan con Stripe
  ADD COLUMN visitas_semana  INT NOT NULL DEFAULT 0, -- Fase 8: para el resumen semanal (cron)
  ADD COLUMN actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX negocios_usuario_id_idx ON negocios (usuario_id);
