import { env } from '../config/env.js';

export async function notifyAdmin(message: string): Promise<void> {
  try {
    if (env.telegramBotToken && env.telegramChatId) {
      await fetch(
        `https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: env.telegramChatId,
            text: message,
          }),
        },
      );
    }

    if (env.adminWebhookUrl) {
      await fetch(env.adminWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message, content: message, timestamp: new Date().toISOString() }),
      });
    }
  } catch {
    // Falha silenciosa para nunca impactar o fluxo principal
  }
}
