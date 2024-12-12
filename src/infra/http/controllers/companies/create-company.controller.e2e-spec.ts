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

describe('Create Company (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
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
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /companies', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/companies')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'MADEV',
        cnpj: '45177684000130',
        phone: '+5541995245271',
        email: 'matheuscardozo4@gmail.com',
        address: 'São Rafael',
        address_number: '123',
        neighborhood: 'Jardim São Paulo',
        city: 'Almirante Tamandaré',
        state: 'PR',
        country: 'BR',
        postal_code: '83501-180',
        latitude: -25.311086,
        longitude: -49.2942842,
        tax: 3.0,
      });

    expect(response.statusCode).toBe(201);

    const companyOnDatabase = await prisma.company.findFirst({
      where: {
        cnpj: '45177684000130',
      },
    });

    expect(companyOnDatabase).toBeTruthy();
  });
});
