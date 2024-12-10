import { Encrypter } from '@/domain/application/cryptography';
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
  let jwt: Encrypter;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(Encrypter);

    await app.init();
  });

  test('[POST] /sessions/refresh-token [201]', async () => {
    const user = await userFactory.makePrismaUser({});

    const accessToken = await jwt.encrypt(
      {
        sub: user.id.toString(),
        roles: user.roles,
        company_id: user.companyId?.toString(),
      },
      'access',
    );

    const refreshToken = await jwt.encrypt(
      {
        sub: user.id.toString(),
        roles: user.roles,
        company_id: user.companyId?.toString(),
      },
      'refresh',
    );

    const response = await request(app.getHttpServer())
      .post('/sessions/refresh-token')
      .send({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      access_token: expect.any(String),
      refresh_token: expect.any(String),
      user: expect.any(Object),
    });
  });
});
