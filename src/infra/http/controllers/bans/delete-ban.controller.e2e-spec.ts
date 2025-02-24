import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { BanFactory } from 'test/factories/make-ban';
import { UserFactory } from 'test/factories/make-user';

describe('Delete Ban (E2E)', () => {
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

  test('[DELETE] /bans/:id', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const ban = await banFactory.makePrismaBan({
      createdBy: user.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .delete(`/bans/${ban.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    const banOnDatabase = await prisma.ban.findUnique({
      where: {
        id: ban.id.toString(),
      },
    });

    expect(banOnDatabase).toBe(null);
  });
});
