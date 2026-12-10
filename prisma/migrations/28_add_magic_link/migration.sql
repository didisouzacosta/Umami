-- UMI-4: autenticação só por Magic Link.

-- AlterTable: e-mail do usuário, opcional enquanto houver usuários sem e-mail.
-- O app grava sempre em minúsculas (normalizeEmail), por isso o índice único basta.
ALTER TABLE "user" ADD COLUMN "email" VARCHAR(255);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateTable: tokens do Magic Link, guardados só como hash SHA-256 (hex).
CREATE TABLE "magic_link_token" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "used_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "magic_link_token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "magic_link_token_token_hash_key" ON "magic_link_token"("token_hash");

-- CreateIndex: contagem de pedidos por usuário numa janela de tempo.
CREATE INDEX "magic_link_token_user_id_created_at_idx" ON "magic_link_token"("user_id", "created_at");

-- Troca das senhas: ninguém entra mais por senha. Cada usuário recebe o hash bcrypt de
-- um segredo aleatório que o banco descarta na hora. Os hashes antigos somem e caem as
-- sessões cujo JWT carrega a impressão do password (pwd). API keys não são afetadas.
-- pgcrypto já vem da 01_init; o IF NOT EXISTS só garante as funções.
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

UPDATE "user"
SET "password" = crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf', 10));
