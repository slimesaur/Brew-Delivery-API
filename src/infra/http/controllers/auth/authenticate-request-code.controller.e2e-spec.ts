import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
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

  test('[POST] /sessions/request-code email [201]', async () => {
    await userFactory.makePrismaUser({
      email: 'johndoe@example.com',
    });

    const response = await request(app.getHttpServer())
      .post('/sessions/request-code')
      .send({
        email: 'johndoe@example.com',
        mode: 'email',
      });

    expect(response.statusCode).toBe(201);
  });

  test('[POST] /sessions/request-code sms [201]', async () => {
    await userFactory.makePrismaUser({
      email: 'johndoe2@example.com',
      phone: '+8615555555555',
    });

    const response = await request(app.getHttpServer())
      .post('/sessions/request-code')
      .send({
        email: 'johndoe2@example.com',
        mode: 'sms',
      });

    expect(response.statusCode).toBe(201);
  });
});
