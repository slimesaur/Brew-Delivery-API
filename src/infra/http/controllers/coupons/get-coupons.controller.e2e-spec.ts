import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { CouponFactory } from 'test/factories/make-coupon';
import { UserFactory } from 'test/factories/make-user';

describe('Get Coupons (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let couponFactory: CouponFactory;
  let companyFactory: CompanyFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory, CouponFactory, CompanyFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    couponFactory = moduleRef.get(CouponFactory);
    companyFactory = moduleRef.get(CompanyFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[GET] /coupons - should list all coupons with pagination', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    await couponFactory.makePrismaCoupon({ code: 'COUPON1' });
    await couponFactory.makePrismaCoupon({ code: 'COUPON2' });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body).toHaveProperty('total');
    expect(response.body).toHaveProperty('page');
    expect(response.body).toHaveProperty('limit');
  });

  test('[GET] /coupons - should list global coupons', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    await couponFactory.makePrismaCoupon({
      code: 'GLOBAL1',
      companyId: null,
    });
    await couponFactory.makePrismaCoupon({
      code: 'GLOBAL2',
      companyId: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    const globalCoupons = response.body.data.filter(
      (c: any) => c.companyId === null,
    );
    expect(globalCoupons.length).toBeGreaterThanOrEqual(2);
  });

  test('[GET] /coupons - should filter coupons by company_id (company + globals)', async () => {
    const company1 = await companyFactory.makePrismaCompany();
    const company2 = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    await couponFactory.makePrismaCoupon({
      code: 'COMP1COUPON',
      companyId: company1.id,
    });
    await couponFactory.makePrismaCoupon({
      code: 'COMP2COUPON',
      companyId: company2.id,
    });
    await couponFactory.makePrismaCoupon({
      code: 'GLOBALCOUPON',
      companyId: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons')
      .query({ 'filter[company_id]': company1.id.toString() })
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    const company1Coupons = response.body.data.filter(
      (c: any) =>
        c.companyId === company1.id.toString() || c.companyId === null,
    );
    const company2Coupons = response.body.data.filter(
      (c: any) => c.companyId === company2.id.toString(),
    );

    expect(company1Coupons.length).toBeGreaterThanOrEqual(2);
    expect(company2Coupons.length).toBe(0);
  });

  test('[GET] /coupons - should filter by name', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    await couponFactory.makePrismaCoupon({
      code: 'SEARCH1',
      name: 'Special Discount',
    });
    await couponFactory.makePrismaCoupon({
      code: 'SEARCH2',
      name: 'Regular Coupon',
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons')
      .query({ 'filter[name]': 'Special' })
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBeGreaterThanOrEqual(1);
    expect(
      response.body.data.some((c: any) => c.name === 'Special Discount'),
    ).toBe(true);
  });

  test('[GET] /coupons - should return coupons with relations', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    await couponFactory.makePrismaCoupon({
      code: 'WITHCOMPANY',
      companyId: company.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    const couponWithCompany = response.body.data.find(
      (c: any) => c.code === 'WITHCOMPANY',
    );
    expect(couponWithCompany).toBeDefined();
    expect(couponWithCompany.company).toBeDefined();
  });

  test('[GET] /coupons - should fail without authentication', async () => {
    const response = await request(app.getHttpServer()).get('/coupons');

    expect(response.statusCode).toBe(401);
  });
});
