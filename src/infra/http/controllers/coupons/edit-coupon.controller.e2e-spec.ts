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

describe('Edit Coupon (E2E)', () => {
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

  test('[PATCH] /coupons/:id - should edit a coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'EDIT10',
      name: 'Original Name',
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .patch(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Updated Name',
        percentage_value: 20,
      });

    expect(response.statusCode).toBe(200);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.name).toBe('Updated Name');
    expect(couponOnDatabase?.percentage_value).toBe(20);
  });

  test('[PATCH] /coupons/:id - should convert code to uppercase when editing', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'ORIGINAL',
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .patch(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        code: 'updated',
      });

    expect(response.statusCode).toBe(200);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.code).toBe('UPDATED');
  });

  test('[PATCH] /coupons/:id - should transform global coupon to company-specific', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      companyId: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .patch(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        company_id: company.id.toString(),
      });

    expect(response.statusCode).toBe(200);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.company_id).toBe(company.id.toString());
  });

  test('[PATCH] /coupons/:id - should transform company-specific coupon to global', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      companyId: company.id,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .patch(`/coupons/${coupon.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        company_id: null,
      });

    expect(response.statusCode).toBe(200);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.company_id).toBeNull();
  });

  test('[PATCH] /coupons/:id - should return 404 for non-existent coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .patch('/coupons/non-existent-id')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Updated',
      });

    expect(response.statusCode).toBe(404);
  });
});
