import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CouponFactory } from 'test/factories/make-coupon';
import { UserFactory } from 'test/factories/make-user';

describe('Toggle Coupon (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let couponFactory: CouponFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory, CouponFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    couponFactory = moduleRef.get(CouponFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /coupons/:id/toggle - should archive an active coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'ACTIVE',
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post(`/coupons/${coupon.id.toString()}/toggle`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.deleted_at).not.toBeNull();
  });

  test('[POST] /coupons/:id/toggle - should unarchive an archived coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'ARCHIVED',
      deletedAt: new Date(),
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post(`/coupons/${coupon.id.toString()}/toggle`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.deleted_at).toBeNull();
  });

  test('[POST] /coupons/:id/toggle - should update updatedAt when toggling', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const coupon = await couponFactory.makePrismaCoupon({
      code: 'UPDATETEST',
      deletedAt: null,
    });

    const originalUpdatedAt = (
      await prisma.coupon.findUnique({
        where: { id: coupon.id.toString() },
      })
    )?.updated_at;

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    await new Promise((resolve) => setTimeout(resolve, 100));

    const response = await request(app.getHttpServer())
      .post(`/coupons/${coupon.id.toString()}/toggle`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(201);

    const couponOnDatabase = await prisma.coupon.findUnique({
      where: {
        id: coupon.id.toString(),
      },
    });

    expect(couponOnDatabase?.updated_at.getTime()).toBeGreaterThan(
      originalUpdatedAt!.getTime(),
    );
  });

  test('[POST] /coupons/:id/toggle - should return 404 for non-existent coupon', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/coupons/non-existent-id/toggle')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(404);
  });

  test('[POST] /coupons/:id/toggle - should fail without authentication', async () => {
    const coupon = await couponFactory.makePrismaCoupon({ code: 'NOAUTH' });

    const response = await request(app.getHttpServer()).post(
      `/coupons/${coupon.id.toString()}/toggle`,
    );

    expect(response.statusCode).toBe(401);
  });
});
