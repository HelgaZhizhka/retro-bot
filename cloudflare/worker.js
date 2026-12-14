// Cloudflare Worker: каждый вечер запускает задачу «Вечерний чек-ин» в GitHub Actions.
// Расписание GitHub (schedule) в этом репозитории опаздывает на ~14 часов, а Cron Triggers Cloudflare срабатывают вовремя.
// Сам ничего в Telegram не отправляет: пропуски, каникулы и защита от дублей остаются в GitHub.
// Секрет воркера: GITHUB_TOKEN — fine-grained токен только на репозиторий retro-bot, право Actions: Read and write.
// Cron Trigger воркера (UTC): 47 16 * * *  → 17:47 Варшава, 19:47 Москва (до перехода на летнее время 28.03.2027).

const DISPATCH_URL =
  'https://api.github.com/repos/HelgaZhizhka/retro-bot/actions/workflows/remind.yml/dispatches';

export default {
  async scheduled(controller, env) {
    const response = await fetch(DISPATCH_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'retro-bot-cron',
      },
      body: JSON.stringify({ ref: 'master' }),
    });
    if (response.status !== 204) {
      throw new Error(`GitHub ответил ${response.status}: ${await response.text()}`);
    }
    console.log(`Задача запущена (${controller.cron})`);
  },

  // Адрес воркера в браузере ничего не запускает
  async fetch() {
    return new Response('retro-bot cron: запуск только по расписанию', { status: 404 });
  },
};
