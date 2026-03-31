-- Создание таблицы пользователей
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    telegram_id BIGINT UNIQUE NOT NULL,
    username VARCHAR(255),
    free_generations_used INT DEFAULT 0,
    total_generations INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы сессий (для поэтапного сбора данных)
CREATE TABLE IF NOT EXISTS user_sessions (
    user_id BIGINT PRIMARY KEY,
    essay_type VARCHAR(20),
    step VARCHAR(50) DEFAULT 'idle',
    source_text TEXT,
    topic TEXT,
    works JSON DEFAULT '[]',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Создание таблицы сочинений
CREATE TABLE IF NOT EXISTS essays (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    essay_type VARCHAR(20) NOT NULL,
    source_text TEXT,
    topic TEXT NOT NULL,
    works_used JSON DEFAULT '[]',
    content TEXT NOT NULL,
    word_count INT,
    is_paid BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Создание таблицы платежей
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    essay_id BIGINT,
    amount DECIMAL(10,2),
    payment_system VARCHAR(20),
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (essay_id) REFERENCES essays(id)
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_users_telegram ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_essays_user_id ON essays(user_id);
CREATE INDEX IF NOT EXISTS idx_essays_type ON essays(essay_type);