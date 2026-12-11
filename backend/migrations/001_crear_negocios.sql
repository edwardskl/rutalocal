CREATE TABLE negocios (
  id         SERIAL PRIMARY KEY,
  nombre     TEXT NOT NULL,
  lat        DOUBLE PRECISION NOT NULL,
  lng        DOUBLE PRECISION NOT NULL,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
