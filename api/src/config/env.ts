import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET obrigatório em produção (mínimo 32 caracteres).');
  }
  if (!process.env.ADMIN_TOKEN || process.env.ADMIN_TOKEN.length < 24) {
    throw new Error('ADMIN_TOKEN obrigatório em produção (mínimo 24 caracteres).');
  }
}

const rawMongoUri = (process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/boravizinho')
  .trim()
  .replace(/^["']|["']$/g, '');

const rawVapidSubject = (process.env.VAPID_SUBJECT ?? 'mailto:contato@boravizinho.app').trim();
const vapidSubject =
  rawVapidSubject.includes('@') && !/^mailto:|^https?:/i.test(rawVapidSubject)
    ? `mailto:${rawVapidSubject}`
    : rawVapidSubject;

export const env = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  mongodbUri: rawMongoUri,
  jwtSecret: process.env.JWT_SECRET ?? 'dev-jwt-secret-change-in-production',
  adminToken: process.env.ADMIN_TOKEN ?? 'dev-admin-token-change-in-production',
  cronSecret: process.env.CRON_SECRET ?? process.env.ADMIN_TOKEN ?? 'dev-admin-token-change-in-production',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  publicApiUrl: process.env.PUBLIC_API_URL ?? 'http://localhost:4000',
  cloudinaryUrl: process.env.CLOUDINARY_URL ?? '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY ?? '',
  vapidPrivateKey: process.env.VAPID_PRIVATE_KEY ?? '',
  vapidSubject,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID ?? '',
  adminWebhookUrl: process.env.ADMIN_WEBHOOK_URL ?? '',
};
