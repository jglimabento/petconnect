CREATE TABLE IF NOT EXISTS users (
 id VARCHAR(36) PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL, role ENUM('adopter','ngo') NOT NULL, city VARCHAR(100) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS pets (
 id VARCHAR(36) PRIMARY KEY, org_id VARCHAR(36) NOT NULL, name VARCHAR(80) NOT NULL,
 species ENUM('Cachorro','Gato','Outro') NOT NULL, sex ENUM('Macho','Fêmea') NOT NULL,
 age VARCHAR(40) NOT NULL, size ENUM('Pequeno','Médio','Grande') NOT NULL, region VARCHAR(100) NOT NULL,
 health VARCHAR(255) NOT NULL, description TEXT NOT NULL, status ENUM('Disponível','Em adoção','Adotado') NOT NULL DEFAULT 'Disponível',
 color VARCHAR(7) NOT NULL DEFAULT '#f0e9fa', fur VARCHAR(7) NOT NULL DEFAULT '#a36d42',
 FOREIGN KEY(org_id) REFERENCES users(id), INDEX idx_pets_status (status), INDEX idx_pets_org(org_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS applications (
 id VARCHAR(36) PRIMARY KEY, pet_id VARCHAR(36) NOT NULL, user_id VARCHAR(36) NOT NULL,
 housing VARCHAR(120) NOT NULL, experience VARCHAR(255) NOT NULL, message TEXT NOT NULL,
 status ENUM('Pendente','Em análise','Aprovada','Rejeitada') NOT NULL DEFAULT 'Pendente',
 feedback VARCHAR(500) NOT NULL DEFAULT '', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(pet_id) REFERENCES pets(id), FOREIGN KEY(user_id) REFERENCES users(id), UNIQUE KEY uq_application(pet_id,user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS favorites (
 user_id VARCHAR(36) NOT NULL, pet_id VARCHAR(36) NOT NULL, PRIMARY KEY(user_id,pet_id),
 FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(pet_id) REFERENCES pets(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS sessions (
 token_hash CHAR(64) PRIMARY KEY, user_id VARCHAR(36) NOT NULL, expires_at DATETIME NOT NULL,
 FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_session_expiry(expires_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
