import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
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
    const user = await userFactory.makePrismaUser({
      email: `matheuscardozo4+e${Date.now()}@gmail.com`,
    });

    const response = await request(app.getHttpServer())
      .post('/sessions/request-code')
      .send({
        email: user.get('email'),
        mode: 'email',
      });

    expect(response.statusCode).toBe(201);
  }, 10000);

  test('[POST] /sessions/request-code sms [201]', async () => {
    const user = await userFactory.makePrismaUser({
      phone: '+5541995245271',
    });

    const response = await request(app.getHttpServer())
      .post('/sessions/request-code')
      .send({
        email: user.get('email'),
        mode: 'sms',
      });

    expect(response.statusCode).toBe(201);
  }, 10000);
});
