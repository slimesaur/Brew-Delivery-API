import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import request from 'supertest';

import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';

import { UserFactory } from 'test/factories/make-user';

describe('Authenticate (E2E)', () => {
  let app: INestApplication;
  let userFactory: UserFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    userFactory = moduleRef.get(UserFactory);

    await app.init();
  });

  test('[POST] /sessions/password [201]', async () => {
    await userFactory.makePrismaUser({
      email: 'johndoe@example.com',
      password: await hash('123456', 8),
    });

    const response = await request(app.getHttpServer())
      .post('/sessions/password')
      .send({
        email: 'johndoe@example.com',
        password: '123456',
      });

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      access_token: expect.any(String),
      refresh_token: expect.any(String),
      user: expect.any(Object),
    });
  });

  test('[POST] /sessions/password [401]', async () => {
    const response = await request(app.getHttpServer())
      .post('/sessions/password')
      .send({
        email: 'johndoe123@example.com',
        password: '123456',
      });

    expect(response.statusCode).toBe(401);
    expect(response.body?.statusCode).toBe(401);
    expect(response.body?.error?.name).toBe('WrongCredentialsError');
  });
});
