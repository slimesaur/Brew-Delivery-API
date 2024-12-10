import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { FreightFactory } from 'test/factories/make-freight';
import { UserFactory } from 'test/factories/make-user';

describe('Create Freight (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let companyFactory: CompanyFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [FreightFactory, UserFactory, CompanyFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    companyFactory = moduleRef.get(CompanyFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /freights', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({
      isAdmin: true,
      companyId: company.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/freights')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        base_value: 0,
        per_km_value: 2,
        max_distance: 25,
        other_values: { '15': 5 },
        company_id: company.id.toString(),
      });

    expect(response.statusCode).toBe(201);

    const freightOnDatabase = await prisma.freight.findFirst({
      where: {
        company_id: company.id.toString(),
      },
    });

    expect(freightOnDatabase).toBeTruthy();
  });
});
