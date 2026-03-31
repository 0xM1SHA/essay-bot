// src/bot/index.ts
import { Bot, Context, session } from 'grammy';
import { config } from '../config';
import { mainMenuKeyboard, confirmKeyboard, continueKeyboard, paymentKeyboard } from './keyboards';
import { UserRepository } from '../db/repositories/user.repository';
import { SessionRepository } from '../db/repositories/session.repository';
import { EssayRepository } from '../db/repositories/essay.repository';
import { essayGeneratorService } from '../services/essay-generator.service';
import { countRussianWords } from '../services/word-counter.service';

const bot = new Bot(config.telegramToken);
const userRepo = new UserRepository();
const sessionRepo = new SessionRepository();
const essayRepo = new EssayRepository();

// Сессия (хранилище временных данных)
bot.use(session({
  initial: () => ({})
}));

// /start команда
bot.command('start', async (ctx) => {
  const user = await userRepo.findOrCreate(ctx.from.id, ctx.from.username);
  const freeLeft = await userRepo.getFreeGenerationsLeft(ctx.from.id);
  
  await sessionRepo.clear(ctx.from.id);
  
  await ctx.reply(
    `📚 *Добро пожаловать в бот для генерации сочинений!*\n\n` +
    `У вас осталось *${freeLeft}* бесплатных генераций.\n\n` +
    `Выберите тип сочинения:`,
    {
      parse_mode: 'Markdown',
      reply_markup: mainMenuKeyboard
    }
  );
});

// Обработка кнопок
bot.callbackQuery(/^(choose_|confirm_|cancel_|new_|main_|pay_)/, async (ctx) => {
  const data = ctx.callbackQuery.data;
  const userId = ctx.from.id;
  
  if (data === 'choose_ege') {
    await sessionRepo.update(userId, { essayType: 'ege', step: 'awaiting_text' });
    await ctx.editMessageText(
      "📝 *ЕГЭ*\n\nПришлите текст, по которому нужно написать сочинение:",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (data === 'choose_oge_13_1') {
    await sessionRepo.update(userId, { essayType: 'oge_13_1', step: 'awaiting_text' });
    await ctx.editMessageText(
      "📖 *ОГЭ 13.1 (лингвистическая тема)*\n\nПришлите текст для анализа:",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (data === 'choose_oge_13_2') {
    await sessionRepo.update(userId, { essayType: 'oge_13_2', step: 'awaiting_text' });
    await ctx.editMessageText(
      "💬 *ОГЭ 13.2 (на основе цитаты)*\n\nПришлите текст для анализа:",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (data === 'choose_oge_13_3') {
    await sessionRepo.update(userId, { essayType: 'oge_13_3', step: 'awaiting_text' });
    await ctx.editMessageText(
      "❤️ *ОГЭ 13.3 (морально-нравственная тема)*\n\nПришлите текст для анализа:",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (data === 'choose_itog') {
    await sessionRepo.update(userId, { essayType: 'itog', step: 'awaiting_topic' });
    await ctx.editMessageText(
      "✨ *Итоговое сочинение*\n\nУкажите направление (тему) сочинения:",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (data === 'confirm_generate') {
    await ctx.editMessageText("⏳ *Генерирую сочинение...*\n\nЭто может занять до 30 секунд", {
      parse_mode: 'Markdown'
    });
    
    const session = await sessionRepo.get(userId);
    if (!session.essayType || !session.topic) {
      await ctx.reply("❌ Ошибка: не все данные собраны. Начните заново: /start");
      return;
    }
    
    // Проверка бесплатных генераций
    const freeLeft = await userRepo.getFreeGenerationsLeft(userId);
    const isFree = freeLeft > 0;
    
    if (!isFree) {
      await ctx.reply(
        "💳 *Бесплатные генерации закончились*\n\nСтоимость одной генерации — 50⭐ Telegram Stars",
        { parse_mode: 'Markdown', reply_markup: paymentKeyboard }
      );
      return;
    }
    
    try {
      // Генерация
      const result = await essayGeneratorService.generate(
        session.essayType,
        session.sourceText || null,
        session.topic,
        session.works || []
      );
      
      // Сохранение
      const user = await userRepo.findOrCreate(userId, ctx.from.username);
      await essayRepo.save({
        userId: user.id,
        essayType: session.essayType,
        sourceText: session.sourceText,
        topic: session.topic,
        worksUsed: session.works,
        content: result.content,
        wordCount: result.wordCount,
        isPaid: !isFree
      });
      
      await userRepo.incrementFreeGenerations(userId);
      await sessionRepo.clear(userId);
      
      // Отправка результата
      const volumeNote = result.retries > 0 
        ? `\n\n⚠️ *Примечание:* после ${result.retries} корректировок объём составил ${result.wordCount} слов.`
        : '';
      
      await ctx.reply(
        `✅ *Сочинение готово!* (${result.wordCount} слов)\n\n${result.content}${volumeNote}`,
        {
          parse_mode: 'Markdown',
          reply_markup: continueKeyboard
        }
      );
      
    } catch (error) {
      console.error('Generation error:', error);
      await ctx.reply(
        "❌ *Ошибка генерации*\n\nПопробуйте позже или обратитесь к администратору.",
        { parse_mode: 'Markdown' }
      );
    }
  }
  
  else if (data === 'cancel_generation' || data === 'main_menu') {
    await sessionRepo.clear(userId);
    await ctx.editMessageText(
      "🏠 *Главное меню*\n\nВыберите тип сочинения:",
      { parse_mode: 'Markdown', reply_markup: mainMenuKeyboard }
    );
  }
  
  else if (data === 'new_generation') {
    await ctx.editMessageText(
      "📚 *Новая генерация*\n\nВыберите тип сочинения:",
      { parse_mode: 'Markdown', reply_markup: mainMenuKeyboard }
    );
  }
  
  else if (data === 'pay_with_stars') {
    // TODO: Интеграция с Telegram Stars
    await ctx.answerCallbackQuery({
      text: "⭐ Оплата через Stars будет доступна в ближайшее время",
      show_alert: true
    });
  }
  
  else if (data === 'help') {
    await ctx.editMessageText(
      "ℹ️ *Помощь*\n\n" +
      "1. Выберите тип сочинения\n" +
      "2. Пришлите текст для анализа\n" +
      "3. Укажите тему/проблему\n" +
      "4. Введите произведения для аргументов (через запятую)\n\n" +
      "Первые 3 генерации бесплатно, далее — 50⭐ Telegram Stars.\n\n" +
      "По вопросам: @support",
      { parse_mode: 'Markdown', reply_markup: mainMenuKeyboard }
    );
  }
  
  await ctx.answerCallbackQuery();
});

// Обработка текстовых сообщений (поэтапный сбор данных)
bot.on('message:text', async (ctx) => {
  const userId = ctx.from.id;
  const text = ctx.message.text;
  
  const session = await sessionRepo.get(userId);
  
  if (session.step === 'awaiting_text' && session.essayType) {
    await sessionRepo.update(userId, { sourceText: text, step: 'awaiting_topic' });
    
    await ctx.reply(
      "📝 *Укажите проблему/тему*\n\n" +
      "Например: *Проблема чести и достоинства*\n\n" +
      "Или напишите *определи сам* — я определю проблему автоматически.",
      { parse_mode: 'Markdown' }
    );
  }
  
  else if (session.step === 'awaiting_topic' && session.essayType) {
    await sessionRepo.update(userId, { topic: text, step: 'awaiting_works' });
    
    const typeConfig = config.essayTypes[session.essayType as keyof typeof config.essayTypes];
    
    if (typeConfig?.requiresWorks) {
      const worksHint = typeConfig.minWorks === 2 
        ? "Введите названия двух произведений через запятую.\nПример: *Война и мир, Преступление и наказание*"
        : "Введите название произведения (можно одно):\nПример: *Капитанская дочка*";
      
      await ctx.reply(
        `📚 *Укажите литературные произведения*\n\n${worksHint}`,
        { parse_mode: 'Markdown' }
      );
    } else {
      // Если произведения не нужны — сразу показываем сводку
      await showSummary(ctx, session);
    }
  }
  
  else if (session.step === 'awaiting_works' && session.essayType) {
    const works = text.split(',').map(w => w.trim()).filter(w => w.length > 0);
    
    await sessionRepo.update(userId, { works });
    await showSummary(ctx, session);
  }
  
  else {
    await ctx.reply(
      "ℹ️ *Начните с выбора типа сочинения:* /start",
      { parse_mode: 'Markdown' }
    );
  }
});

async function showSummary(ctx: Context, session: any) {
  const typeConfig = config.essayTypes[session.essayType as keyof typeof config.essayTypes];
  
  const summary = `
📋 *Сводка для генерации:*

*Тип:* ${typeConfig?.name || session.essayType}
*Тема:* ${session.topic}
${session.works.length ? `*Произведения:* ${session.works.join(', ')}` : '*Произведения:* не требуются'}

✅ Всё верно? Нажмите кнопку для генерации.
  `;
  
  await ctx.reply(summary, {
    parse_mode: 'Markdown',
    reply_markup: confirmKeyboard
  });
}

// Запуск бота
export async function startBot() {
  bot.catch((err) => {
    console.error('🔴 Bot error:', err);
  });
  
  try {
    console.log('📡 Запуск Telegram бота...');
    
    // Запускаем polling сразу без инициализации
    // Инициализация произойдёт при первом запросе
    console.log('🤖 Запуск polling (может занять немного времени)...');
    
    bot.start({
      allowed_updates: ['message', 'callback_query'],
      onStart: () => {
        console.log('✅ Бот запущен успешно!');
        console.log('💬 Бот готов принимать сообщения из Telegram');
      },
    }).catch((err: any) => {
      console.error('❌ Ошибка при запуске polling:');
      console.error('   ' + err.message);
      console.warn('\n🔧 Рекомендации:');
      console.warn('   1. Если ошибка сети - используйте VPN');
      console.warn('   2. Проверьте, что Telegram доступен');
      console.warn('   3. Убедитесь, что токен правильный');
    });
    
  } catch (error: any) {
    console.error('❌ Ошибка при запуске бота:');
    console.error('   ' + error.message);
    throw error;
  }
}