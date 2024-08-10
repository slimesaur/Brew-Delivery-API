import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { hash } from 'bcryptjs';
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

    userFactory = moduleRef.get(UserFactory);

    await app.init();
  });

  test('[POST] /sessions/request-code [201]', async () => {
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
});
