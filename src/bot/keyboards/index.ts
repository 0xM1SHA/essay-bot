// src/bot/keyboards/index.ts
import { InlineKeyboard } from 'grammy';

export const mainMenuKeyboard = new InlineKeyboard()
  .text('📝 ЕГЭ', 'choose_ege')
  .row()
  .text('📖 ОГЭ 13.1 (лингвистика)', 'choose_oge_13_1')
  .row()
  .text('💬 ОГЭ 13.2 (цитата)', 'choose_oge_13_2')
  .row()
  .text('❤️ ОГЭ 13.3 (мораль)', 'choose_oge_13_3')
  .row()
  .text('✨ Итоговое сочинение', 'choose_itog')
  .row()
  .text('ℹ️ Помощь', 'help')
  .text('⭐ Купить генерации', 'buy');

export const confirmKeyboard = new InlineKeyboard()
  .text('✅ Сгенерировать', 'confirm_generate')
  .text('❌ Отмена', 'cancel_generation');

export const continueKeyboard = new InlineKeyboard()
  .text('➕ Новая генерация', 'new_generation')
  .text('🏠 Главное меню', 'main_menu');

export const paymentKeyboard = new InlineKeyboard()
  .text('⭐ Оплатить Stars (50⭐)', 'pay_with_stars')
  .text('🏠 Главное меню', 'main_menu');