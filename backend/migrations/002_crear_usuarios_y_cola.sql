CREATE TABLE usuarios (
  id             SERIAL PRIMARY KEY,
  email          TEXT UNIQUE NOT NULL,
  password_hash  TEXT NOT NULL,
  idioma         TEXT NOT NULL DEFAULT 'es',
  creado_en      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cola de trabajos en Postgres (fase 6). Un "worker" toma trabajos con:
--   SELECT * FROM trabajos WHERE estado = 'pendiente'
--   ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1;
CREATE TABLE trabajos (
  id         BIGSERIAL PRIMARY KEY,
  tipo       TEXT NOT NULL,            -- ej. 'enviar_correo', 'avisar_slack'
  payload    JSONB NOT NULL,
  estado     TEXT NOT NULL DEFAULT 'pendiente', -- pendiente | hecho | error
  intentos   INT NOT NULL DEFAULT 0,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
