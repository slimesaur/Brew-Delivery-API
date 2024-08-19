import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { Encrypter } from '@/domain/application/cryptography';

import { UserFactory } from 'test/factories/make-user';
import { AttachmentFactory } from 'test/factories/make-attachment';

describe('Upload attachment (E2E)', () => {
  let app: INestApplication;
  let userFactory: UserFactory;
  let attachmentFactory: AttachmentFactory;
  let jwt: Encrypter;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory, AttachmentFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    userFactory = moduleRef.get(UserFactory);
    attachmentFactory = moduleRef.get(AttachmentFactory);

    jwt = moduleRef.get(Encrypter);

    await app.init();
  });

  test('[POST] /attachments/:attachmentId', async () => {
    const user = await userFactory.makePrismaUser({});
    const attachment = await attachmentFactory.makePrismaAttachment({});

    const accessToken = await jwt.encrypt(
      {
        sub: user.id.toString(),
        roles: user.roles,
      },
      'access',
    );

    const response = await request(app.getHttpServer())
      .post(`/attachments/${attachment.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', './test/e2e/sample-upload.png');

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      attachmentId: attachment.id.toString(),
    });
  });
});
