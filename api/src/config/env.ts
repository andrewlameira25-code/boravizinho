import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/boravizinho',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-jwt-secret-change-in-production',
  adminToken: process.env.ADMIN_TOKEN ?? 'dev-admin-token-change-in-production',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  publicApiUrl: process.env.PUBLIC_API_URL ?? 'http://localhost:4000',
};
