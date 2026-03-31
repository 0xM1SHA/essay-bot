// create-db.js
import * as mariadb from 'mariadb';

const pool = mariadb.createPool({
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: 'root123',
  connectionLimit: 1
});

async function createDatabase() {
  let conn;
  try {
    console.log('🔌 Подключение к MariaDB...');
    conn = await pool.getConnection();
    console.log('✅ Подключено');
    
    // Создаём базу данных
    await conn.query('CREATE DATABASE IF NOT EXISTS essay_bot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✅ База данных essay_bot создана');
    
    // Переключаемся на новую БД
    await conn.query('USE essay_bot');
    
    // Создаём таблицы
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        telegram_id BIGINT UNIQUE NOT NULL,
        username VARCHAR(255),
        free_generations_used INT DEFAULT 0,
        total_generations INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица users создана');
    
    await conn.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        user_id BIGINT PRIMARY KEY,
        essay_type VARCHAR(20),
        step VARCHAR(50) DEFAULT 'idle',
        source_text TEXT,
        topic TEXT,
        works JSON DEFAULT '[]',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица user_sessions создана');
    
    await conn.query(`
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
      )
    `);
    console.log('✅ Таблица essays создана');
    
    await conn.query(`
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
      )
    `);
    console.log('✅ Таблица payments создана');
    
    // Индексы
    try {
      await conn.query('CREATE INDEX idx_users_telegram ON users(telegram_id)');
      console.log('✅ Индекс idx_users_telegram создан');
    } catch (e) {}
    
    try {
      await conn.query('CREATE INDEX idx_essays_user_id ON essays(user_id)');
      console.log('✅ Индекс idx_essays_user_id создан');
    } catch (e) {}
    
    try {
      await conn.query('CREATE INDEX idx_essays_type ON essays(essay_type)');
      console.log('✅ Индекс idx_essays_type создан');
    } catch (e) {}
    
    console.log('\n🎉 База данных успешно создана!');
    console.log('📊 Таблицы: users, user_sessions, essays, payments');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error('Проверьте что MariaDB запущена на порту 3307');
  } finally {
    if (conn) conn.release();
    await pool.end();
  }
}

createDatabase();