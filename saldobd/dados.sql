BEGIN;

CREATE TABLE IF NOT EXISTS contas (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL UNIQUE,
    celular TEXT NOT NULL UNIQUE,
    saldo_centavos BIGINT NOT NULL CHECK (saldo_centavos >= 0)
);

CREATE TABLE IF NOT EXISTS transferencias (
    id BIGSERIAL PRIMARY KEY,
    origem_id BIGINT NOT NULL REFERENCES contas(id),
    destino_id BIGINT NOT NULL REFERENCES contas(id),
    valor_centavos BIGINT NOT NULL CHECK (valor_centavos > 0),
    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (origem_id <> destino_id)
);

INSERT INTO contas (nome, celular, saldo_centavos) VALUES
    ('porta1', 'simulacao-1', 300000),
    ('porta2', 'simulacao-2', 300000)
ON CONFLICT DO NOTHING;

COMMIT;
