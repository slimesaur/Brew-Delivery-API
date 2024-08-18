import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { Encrypter } from '@/domain/application/cryptography';

import { UserFactory } from 'test/factories/make-user';

describe('Upload attachment (E2E)', () => {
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

  test('[POST] /attachments', async () => {
    const user = await userFactory.makePrismaUser({});

    const accessToken = await jwt.encrypt(
      {
        sub: user.id.toString(),
        roles: user.roles,
      },
      'access',
    );

    const response = await request(app.getHttpServer())
      .post('/attachments')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', './test/e2e/sample-upload.png');

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      attachmentId: expect.any(String),
    });
  });
});
