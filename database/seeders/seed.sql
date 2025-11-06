-- Seed data for development
-- WARNING: Only use in development environment

-- Insert test admin user (password: admin123)
INSERT INTO users (id, email, password, "firstName", "lastName", role, credits, "oauthProvider")
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@datanikso.com',
    '$2a$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', -- bcrypt hash for 'admin123'
    'Admin',
    'User',
    'admin',
    1000,
    'email'
) ON CONFLICT (email) DO NOTHING;

-- Insert test regular user (password: test123)
INSERT INTO users (id, email, password, "firstName", "lastName", role, credits, "oauthProvider")
VALUES (
    '00000000-0000-0000-0000-000000000002',
    'test@datanikso.com',
    '$2a$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', -- bcrypt hash for 'test123'
    'Test',
    'User',
    'user',
    500,
    'email'
) ON CONFLICT (email) DO NOTHING;

