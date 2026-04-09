-- V1: Core schema
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('ADMIN', 'USER');
CREATE TYPE txn_type AS ENUM ('CREDIT', 'DEBIT');
CREATE TYPE txn_status AS ENUM ('PENDING','COMPLETED','FAILED','REVERSED');
CREATE TYPE request_status AS ENUM ('PENDING','APPROVED','REJECTED');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password_hash VARCHAR(72) NOT NULL,
  role user_role NOT NULL DEFAULT 'USER',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  balance NUMERIC(18,4) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'TZS',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, currency)
);

-- Transfer ID: 10-char uppercase alphanumeric (custom, not UUID)
CREATE TABLE transactions (
  id CHAR(10) PRIMARY KEY,
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  type txn_type NOT NULL,
  amount NUMERIC(18,4) NOT NULL CHECK (amount > 0),
  balance_before NUMERIC(18,4) NOT NULL,
  balance_after NUMERIC(18,4) NOT NULL,
  reference_id CHAR(10),
  idempotency_key VARCHAR(100),
  status txn_status NOT NULL DEFAULT 'COMPLETED',
  description VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_txn_wallet_id ON transactions(wallet_id);
CREATE INDEX idx_txn_reference_id ON transactions(reference_id);
CREATE INDEX idx_txn_created_at ON transactions(created_at DESC);

CREATE TABLE top_up_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  amount NUMERIC(18,4) NOT NULL CHECK (amount > 0),
  reference_note VARCHAR(500),
  status request_status NOT NULL DEFAULT 'PENDING',
  rejection_reason VARCHAR(500),
  resolved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER LANGUAGE plpgsql AS
$$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_wallets_updated_at
  BEFORE UPDATE ON wallets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
