import { config } from 'dotenv';

import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { execSync } from 'node:child_process';
import { DomainEvents } from '@/core/events/domain-events';
import { Redis } from 'ioredis';
import { envSchema } from '@/infra/env/env';

config({ path: '.env', override: true });
config({ path: '.env.test', override: true });

const env = envSchema.parse(process.env);

const prisma = new PrismaClient();
const redis = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  db: env.REDIS_DB,
});

function generateUniqueDatabaseURL(schemaId: string) {
  if (!env.DATABASE_HOST) {
    throw new Error('Please provide a DATABASE_HOST environment variable.');
  }

  if (!env.DATABASE_PORT) {
    throw new Error('Please provide a DATABASE_PORT environment variable.');
  }

  if (!env.DATABASE_USER) {
    throw new Error('Please provide a DATABASE_USER environment variable.');
  }

  if (!env.DATABASE_USER) {
    throw new Error('Please provide a DATABASE_USER environment variable.');
  }

  if (!env.DATABASE_PASS) {
    throw new Error('Please provide a DATABASE_PASS environment variable.');
  }

  return `postgresql://${env.DATABASE_USER}:${env.DATABASE_PASS}@${env.DATABASE_HOST}:${env.DATABASE_PORT}/${schemaId}`;
}

const schemaId = randomUUID();

beforeAll(async () => {
  const databaseURL = generateUniqueDatabaseURL(schemaId);

  process.env.DATABASE_URL = databaseURL;

  DomainEvents.shouldRun = false;

  await redis.flushdb();

  execSync('pnpm prisma migrate deploy');
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`);
  await prisma.$disconnect();
});
