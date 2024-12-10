import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { FreightFactory } from 'test/factories/make-freight';
import { UserFactory } from 'test/factories/make-user';

describe('Delete Freight (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let freightFactory: FreightFactory;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [FreightFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    freightFactory = moduleRef.get(FreightFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[DELETE] /freights/:id', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const freight = await freightFactory.makePrismaFreight({ companyId: null });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .delete(`/freights/${freight.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(204);

    const freightOnDatabase = await prisma.freight.findFirst({
      where: {
        company_id: null,
      },
    });

    expect(freightOnDatabase).toBeNull();
  });
});
