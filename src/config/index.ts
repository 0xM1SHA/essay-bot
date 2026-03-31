import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Telegram
  telegramToken: process.env.TELEGRAM_BOT_TOKEN!,
  
  // YandexGPT
  yandexApiKey: process.env.YANDEX_API_KEY!,
  yandexFolderId: process.env.YANDEX_FOLDER_ID!,
  yandexApiUrl: 'https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
  
  // Database (MariaDB)
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3307,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root123',
    database: process.env.DB_NAME || 'smart_notes_v2',
    connectionLimit: 10
  },
  
  // App
  port: Number(process.env.PORT) || 8301,
  freeGenerationsLimit: Number(process.env.FREE_GENERATIONS_LIMIT) || 3,
  maxRetries: 2,
  
  // Essay types config
  essayTypes: {
    ege: {
      name: 'ЕГЭ',
      targetMin: 200,
      targetMax: 250,
      requiresText: true,
      requiresWorks: true,
      minWorks: 1,
      maxWorks: 2
    },
    oge_13_1: {
      name: 'ОГЭ 13.1 (лингвистика)',
      targetMin: 80,
      targetMax: 100,
      requiresText: true,
      requiresWorks: false,
      minWorks: 0,
      maxWorks: 0
    },
    oge_13_2: {
      name: 'ОГЭ 13.2 (цитата)',
      targetMin: 80,
      targetMax: 100,
      requiresText: true,
      requiresWorks: false,
      minWorks: 0,
      maxWorks: 0
    },
    oge_13_3: {
      name: 'ОГЭ 13.3 (мораль)',
      targetMin: 80,
      targetMax: 100,
      requiresText: true,
      requiresWorks: true,
      minWorks: 1,
      maxWorks: 1
    },
    itog: {
      name: 'Итоговое сочинение',
      targetMin: 280,
      targetMax: 320,
      requiresText: false,
      requiresWorks: true,
      minWorks: 2,
      maxWorks: 2
    }
  }
};