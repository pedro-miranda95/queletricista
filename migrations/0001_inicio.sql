-- Cada orçamento é guardado como JSON em "dados". O número é ano + sequência.
CREATE TABLE orcamentos (
  id TEXT PRIMARY KEY,
  ano INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  dados TEXT NOT NULL,
  criado_por TEXT NOT NULL,
  criado_em TEXT NOT NULL,
  alterado_em TEXT NOT NULL,
  UNIQUE (ano, seq)
);
CREATE INDEX orcamentos_criado ON orcamentos (criado_em DESC);
