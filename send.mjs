// Отправляет вечернее напоминание в группу Telegram.
// Переменные окружения: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID; DRY_RUN=1 — только показать.
import { appendFileSync, readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const today = process.env.TODAY ?? new Date().toISOString().slice(0, 10);

const pause = config.skip.find(({ from, to }) => today >= from && today <= to);
if (pause) {
  console.log(`${today}: пропуск (${pause.note})`);
  process.exit(0);
}
if (config.end && today > config.end) {
  console.log(`${today}: курс закончился (${config.end}), не отправляю`);
  process.exit(0);
}

if (process.env.DRY_RUN === '1') {
  console.log(`${today}: DRY_RUN, отправил бы:\n${config.message}`);
  process.exit(0);
}

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
if (!token || !chatId) {
  console.error('Нет TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID');
  process.exit(1);
}

const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chat_id: chatId, text: config.message }),
});
const result = await response.json();
if (!result.ok) {
  console.error(`Telegram ответил ошибкой: ${result.error_code} ${result.description}`);
  process.exit(1);
}
console.log(`${today}: отправлено`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'sent=true\n');
