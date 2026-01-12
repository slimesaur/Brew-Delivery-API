import { z } from 'zod';

export const envSchema = z.object({
  // node
  NODE_ENV: z.string().optional().default('development'),

  // app
  PORT: z.coerce.number().optional().default(3333),
  APP_NAME: z.string().optional().default('brew'),
  APP_VERSION: z.string().optional().default('0.0.1'),
  APP_API_URL: z.string(),
  APP_VIEW_URL: z.string(),

  // database
  DATABASE_URL: z.string(),
  DATABASE_HOST: z.string().optional(),
  DATABASE_PORT: z.string().optional(),
  DATABASE_USER: z.string().optional(),
  DATABASE_PASS: z.string().optional(),
  DATABASE_NAME: z.string().optional(),

  // auth
  JWT_ACCESS_PRIVATE_KEY: z.string(),
  JWT_ACCESS_PUBLIC_KEY: z.string(),
  JWT_ACCESS_EXPIRES_IN_HOURS: z.coerce.number().optional().default(1),
  JWT_REFRESH_PRIVATE_KEY: z.string(),
  JWT_REFRESH_PUBLIC_KEY: z.string(),
  JWT_REFRESH_EXPIRES_IN_HOURS: z.coerce.number().optional().default(336),

  // storage
  STORAGE_PROVIDER: z.enum(['local', 'r2']).optional().default('local'),
  STORAGE_LOCAL_PATH: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  AWS_BUCKET_NAME: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),

  // redis
  REDIS_HOST: z.string().optional().default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().optional().default(6379),
  REDIS_DB: z.coerce.number().optional().default(0),
  REDIS_PASSWORD: z.string().optional(),

  // mail
  MAIL_HOST: z.string(),
  MAIL_PORT: z.coerce.number(),
  MAIL_USER: z.string(),
  MAIL_PASS: z.string(),
  MAIL_FROM: z.string(),
  MAIL_TLS: z.coerce.boolean().optional().default(true),
  MAIL_SECURE: z.coerce.boolean().optional().default(false),
  MAIL_PREVIEW: z.coerce.boolean().optional().default(false),

  // sms
  CLICKSEND_USERNAME: z.string(),
  CLICKSEND_KEY: z.string(),
  CLICKSEND_HOST: z.string(),
  CLICKSEND_TEST: z.coerce.boolean().optional().default(false),

  // foody delivery
  FOODY_DELIVERY_URL: z.string(),

  // ifood
  IFOOD_URL: z.string().url(),

  // ifood food
  IFOOD_FOOD_WEBHOOK_SECRET: z.string(),
  IFOOD_FOOD_CLIENT_ID: z.string(),
  IFOOD_FOOD_CLIENT_SECRET: z.string(),

  // ifood grocery
  IFOOD_GROCERY_WEBHOOK_SECRET: z.string(),
  IFOOD_GROCERY_CLIENT_ID: z.string(),
  IFOOD_GROCERY_CLIENT_SECRET: z.string(),

  // bling
  BLING_URL: z.string().url(),

  // logger
  LOGGER_URL: z.string().url(),
  LOGGER_TOKEN: z.string(),
});

export type Env = z.infer<typeof envSchema>;
