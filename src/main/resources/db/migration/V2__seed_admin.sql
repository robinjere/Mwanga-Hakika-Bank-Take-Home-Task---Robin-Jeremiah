-- V2: Seed admin account
-- Password = 'Admin@1234' bcrypt hash, strength 12
-- In production, override via SQL migration with your own hash or use a secret manager
INSERT INTO users (id, full_name, email, phone, password_hash, role)
VALUES (
  gen_random_uuid(),
  'System Admin',
  'admin@mhbbank.co.tz',
  '+255700000000',
  '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'ADMIN'
)
ON CONFLICT (email) DO NOTHING;

-- Create wallet for admin
INSERT INTO wallets (user_id, balance, currency)
SELECT id, 0, 'TZS' FROM users WHERE email = 'admin@mhbbank.co.tz'
ON CONFLICT (user_id, currency) DO NOTHING;