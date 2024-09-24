import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { CacheModule } from '@/infra/cache/cache.module';
import { RedisService } from '@/infra/cache/redis/redis.service';
import { EnvModule } from '@/infra/env/env.module';

import { UserFactory } from 'test/factories/make-user';

describe('Authenticate (E2E)', () => {
  let app: INestApplication;
  let userFactory: UserFactory;
  let cache: RedisService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule, CacheModule, EnvModule],
      providers: [UserFactory, RedisService],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    userFactory = moduleRef.get(UserFactory);
    cache = moduleRef.get(RedisService);

    await app.init();
  });

  test('[POST] /sessions/code [401]', async () => {
    let response = await request(app.getHttpServer())
      .post('/sessions/code')
      .send({
        email: 'johndoe@example.com',
        code: '123456',
      });

    expect(response.statusCode).toBe(401);

    const user = await userFactory.makePrismaUser({});

    response = await request(app.getHttpServer()).post('/sessions/code').send({
      email: user.props.email,
      code: '123456',
    });

    expect(response.statusCode).toBe(401);
  });

  test('[POST] /sessions/code [201]', async () => {
    const code = String(Math.floor(Math.random() * 1000000));

    const user = await userFactory.makePrismaUser({
      email: 'valid' + code + '@gmail.com',
    });

    await cache.set(`__auth:${user.id.toString()}`, code);

    let response = await request(app.getHttpServer())
      .post('/sessions/code')
      .send({
        email: user.props.email,
        code: code,
      });

    expect(response.statusCode).toBe(201);

    response = await request(app.getHttpServer()).post('/sessions/code').send({
      email: user.props.email,
      code: code,
    });

    expect(response.statusCode).toBe(401);
  });
});
