import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { BannerFactory } from 'test/factories/make-banner';
import { UserFactory } from 'test/factories/make-user';

describe('Edit Banner (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let bannerFactory: BannerFactory;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BannerFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    bannerFactory = moduleRef.get(BannerFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[PATCH] /banners/:id', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const banner = await bannerFactory.makePrismaBanner({
      attachmentId: null,
      categoryId: null,
      subCategoryId: null,
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const name = (banner.props.name += ' - Edited');

    const response = await request(app.getHttpServer())
      .patch(`/banners/${banner.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name,
      });

    expect(response.statusCode).toBe(204);

    const bannerOnDatabase = await prisma.banner.findUnique({
      where: {
        id: banner.id.toString(),
      },
    });

    expect(bannerOnDatabase?.name).toBe(name);
  });
});
