import { DomainEvents } from '@/core/events/domain-events';
import { envSchema } from '@/infra/env/env';
import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import { Redis } from 'ioredis';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

config({ path: '.env', override: true });
config({ path: '.env.test', override: true });

const env = envSchema.parse(process.env);

const prisma = new PrismaClient();
const redis = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  db: env.REDIS_DB,
});

const schemaId = randomUUID();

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

beforeAll(async () => {
  const databaseURL = generateUniqueDatabaseURL(schemaId);

  process.env.DATABASE_URL = databaseURL;

  DomainEvents.shouldRun = false;

  await prisma.$disconnect();

  execSync('yarn prisma migrate deploy');

  await redis.flushdb();
});

afterAll(async () => {
  await redis.flushdb();

  try {
    await prisma.$executeRawUnsafe(`
       SELECT pg_terminate_backend(pg_stat_activity.pid)
       FROM pg_stat_activity
       WHERE pg_stat_activity.datname = '${schemaId}'
         AND pid <> pg_backend_pid()
     `);
    await prisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${schemaId}";`);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to cleanup test database:', err);
  } finally {
    await prisma.$disconnect();
  }
});
