
-- =====================================================
-- UM SONHO POR UM SONHO
-- Estrutura inicial do banco PostgreSQL
-- =====================================================

BEGIN;

-- 1. PARTICIPANTES
CREATE TABLE IF NOT EXISTS public.participantes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. NÃšMEROS DA CAMPANHA
CREATE TABLE IF NOT EXISTS public.raffle_numbers (
    numero INTEGER PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'livre',
    reservado_ate TIMESTAMPTZ,
    reserva_expira_em TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT raffle_numbers_numero_check
        CHECK (numero BETWEEN 1 AND 1000),

    CONSTRAINT raffle_numbers_status_check
        CHECK (status IN ('livre', 'reservada', 'paga'))
);

-- 3. COMPRAS ONLINE AGRUPADAS
CREATE TABLE IF NOT EXISTS public.compras_online (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participante_id UUID NOT NULL
        REFERENCES public.participantes(id),
    status_pagamento TEXT NOT NULL DEFAULT 'pendente',
    total_centavos INTEGER NOT NULL,
    mercado_pago_preference_id TEXT,
    mercado_pago_payment_id TEXT UNIQUE,
    reserva_expira_em TIMESTAMPTZ NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT compras_online_status_check
        CHECK (status_pagamento IN ('pendente', 'pago', 'cancelado', 'revisao')),

    CONSTRAINT compras_online_total_check
        CHECK (total_centavos > 0)
);

-- 4. COMPRAS DE COTAS
CREATE TABLE IF NOT EXISTS public.compras_cotas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participante_id UUID NOT NULL
        REFERENCES public.participantes(id),
    numero_cota INTEGER NOT NULL
        REFERENCES public.raffle_numbers(numero),
    status_pagamento TEXT NOT NULL DEFAULT 'pendente',
    mercado_pago_payment_id TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    mercado_pago_preference_id TEXT,
    reserva_expira_em TIMESTAMPTZ,
    origem_venda TEXT NOT NULL DEFAULT 'online',
    metodo_pagamento TEXT NOT NULL DEFAULT 'mercado_pago',
    valor_centavos INTEGER NOT NULL DEFAULT 4500,
    registrado_por TEXT,
    grupo_compra_id UUID
        REFERENCES public.compras_online(id),

    CONSTRAINT compras_cotas_status_check
        CHECK (status_pagamento IN ('pendente', 'pago', 'cancelado', 'revisao')),

    CONSTRAINT compras_cotas_origem_check
        CHECK (origem_venda IN ('online', 'presencial')),

    CONSTRAINT compras_cotas_metodo_check
        CHECK (metodo_pagamento IN (
            'mercado_pago', 'dinheiro', 'pix', 'debito', 'credito'
        )),

    CONSTRAINT compras_cotas_valor_check
        CHECK (valor_centavos > 0)
);

-- 5. ÃNDICES
CREATE INDEX IF NOT EXISTS idx_compras_cotas_grupo_compra
    ON public.compras_cotas(grupo_compra_id);

CREATE INDEX IF NOT EXISTS idx_compras_cotas_numero_status
    ON public.compras_cotas(numero_cota, status_pagamento);

CREATE UNIQUE INDEX IF NOT EXISTS idx_compras_cotas_payment_id_unico
    ON public.compras_cotas(mercado_pago_payment_id)
    WHERE mercado_pago_payment_id IS NOT NULL;

-- 6. CADASTRO INICIAL DAS 1.000 COTAS
INSERT INTO public.raffle_numbers (numero, status)
SELECT numero, 'livre'
FROM generate_series(1, 1000) AS numero
ON CONFLICT (numero) DO NOTHING;

COMMIT;

