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

describe('Create Coupon (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let companyFactory: CompanyFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory, CompanyFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    companyFactory = moduleRef.get(CompanyFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /coupons - should create a global coupon (admin)', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/coupons')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Global Coupon',
        code: 'GLOBAL10',
        type: 'PERCENTAGE',
        description: 'Global discount coupon',
        fixed_value: 0,
        percentage_value: 10,
        is_percentage: true,
        is_fixed: false,
        is_single_use: false,
        limit_of_uses: 100,
        minimum_order_value: 5000,
        minimum_orders: 0,
        max_discount: 5000,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        active: true,
      });

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findFirst({
      where: {
        code: 'GLOBAL10',
        company_id: null,
      },
    });

    expect(couponOnDatabase).toBeTruthy();
    expect(couponOnDatabase?.company_id).toBeNull();
  });

  test('[POST] /coupons - should create a company-specific coupon', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({
      isEmployee: true,
      companyId: company.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/coupons')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Company Coupon',
        code: 'COMPANY15',
        type: 'FIXED',
        description: 'Company discount coupon',
        fixed_value: 1500,
        percentage_value: 0,
        is_percentage: false,
        is_fixed: true,
        is_single_use: false,
        limit_of_uses: 50,
        minimum_order_value: 10000,
        minimum_orders: 0,
        max_discount: 1500,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        active: true,
        company_id: company.id.toString(),
      });

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findFirst({
      where: {
        code: 'COMPANY15',
        company_id: company.id.toString(),
      },
    });

    expect(couponOnDatabase).toBeTruthy();
    expect(couponOnDatabase?.company_id).toBe(company.id.toString());
  });

  test('[POST] /coupons - should convert code to uppercase', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/coupons')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Lowercase Test',
        code: 'lowercase20',
        type: 'PERCENTAGE',
        description: 'Test uppercase conversion',
        fixed_value: 0,
        percentage_value: 20,
        is_percentage: true,
        is_fixed: false,
        is_single_use: false,
        limit_of_uses: 100,
        minimum_order_value: 0,
        minimum_orders: 0,
        max_discount: 10000,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        active: true,
      });

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findFirst({
      where: {
        code: 'LOWERCASE20',
      },
    });

    expect(couponOnDatabase).toBeTruthy();
    expect(couponOnDatabase?.code).toBe('LOWERCASE20');
  });

  test('[POST] /coupons - should fail without authentication', async () => {
    const response = await request(app.getHttpServer())
      .post('/coupons')
      .send({
        name: 'Test Coupon',
        code: 'TEST10',
        type: 'PERCENTAGE',
        description: 'Test',
        fixed_value: 0,
        percentage_value: 10,
        is_percentage: true,
        is_fixed: false,
        is_single_use: false,
        limit_of_uses: 100,
        minimum_order_value: 0,
        minimum_orders: 0,
        max_discount: 10000,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        active: true,
      });

    expect(response.statusCode).toBe(401);
  });
});
