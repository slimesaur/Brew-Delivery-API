import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { UserFactory } from 'test/factories/make-user';

describe('Edit Company (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let companyFactory: CompanyFactory;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [CompanyFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    companyFactory = moduleRef.get(CompanyFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[PATCH] /companies/:id', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const name = (company.props.name += ' - Edited');

    const response = await request(app.getHttpServer())
      .patch(`/companies/${company.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name,
      });

    expect(response.statusCode).toBe(200);

    const companyOnDatabase = await prisma.company.findUnique({
      where: {
        id: company.id.toString(),
      },
    });

    expect(companyOnDatabase?.name).toBe(name);
  });
});
