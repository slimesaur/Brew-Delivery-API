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

describe('Get Coupon By Id (E2E)', () => {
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

  test('[GET] /coupons/:id - should return coupon by id with relations', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'DETAILED',
      name: 'Detailed Coupon',
      companyId: company.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(response.body.code).toBe('DETAILED');
    expect(response.body.name).toBe('Detailed Coupon');
    expect(response.body).toHaveProperty('company');
    expect(response.body).toHaveProperty('users');
    expect(response.body).toHaveProperty('categories');
    expect(response.body).toHaveProperty('products');
  });

  test('[GET] /coupons/:id - should return global coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'GLOBALDETAIL',
      companyId: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.code).toBe('GLOBALDETAIL');
    expect(response.body.companyId).toBeNull();
    expect(response.body.company).toBeNull();
  });

  test('[GET] /coupons/:id - should return 404 for non-existent coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/coupons/non-existent-id')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(404);
  });

  test('[GET] /coupons/:id - should fail without authentication', async () => {
    const coupon = await couponFactory.makePrismaCoupon({ code: 'NOAUTH' });

    const response = await request(app.getHttpServer()).get(
      `/coupons/${coupon.id.toString()}`,
    );

    expect(response.statusCode).toBe(401);
  });
});
