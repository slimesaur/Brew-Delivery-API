import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';

import { BanFactory } from 'test/factories/make-ban';
import { UserFactory } from 'test/factories/make-user';

describe('Create Ban (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let banFactory: BanFactory;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BanFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    banFactory = moduleRef.get(BanFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /bans', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const response = await request(app.getHttpServer())
      .post('/bans')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        type: 'EMAIL',
        value: 'email@gmail.com',
      });

    expect(response.statusCode).toBe(201);

    const banOnDatabase = await prisma.ban.findFirst({
      where: {
        value: 'email@gmail.com',
      },
    });

    expect(banOnDatabase).toBeTruthy();
  });
});
