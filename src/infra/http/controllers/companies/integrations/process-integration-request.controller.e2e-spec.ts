import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { UserFactory } from 'test/factories/make-user';

describe('Process Integration Request (E2E)', () => {
  let app: INestApplication;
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

    companyFactory = moduleRef.get(CompanyFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[POST] /companies/:id/integrations/:provider - should be able to process integration request', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const requestData = {
      action: 'sync-orders',
      params: {
        startDate: '2024-01-01',
        limit: 100,
      },
    };

    const response = await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations/ifood`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(requestData)
      .expect(200);

    expect(response.body).toEqual({
      success: expect.any(Boolean),
    });
  });

  test('[POST] /companies/:id/integrations/:provider - should handle request without params', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const requestData = {
      action: 'health-check',
    };

    const response = await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations/bling-orders`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(requestData)
      .expect(200);

    expect(response.body).toEqual({
      success: expect.any(Boolean),
    });
  });

  test('[POST] /companies/:id/integrations/:provider - should return 404 when company does not exist', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const requestData = {
      action: 'sync-inventory',
      params: { force: true },
    };

    await request(app.getHttpServer())
      .post('/companies/non-existing-company-id/integrations/bling-inventory')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(requestData)
      .expect(404);
  });

  test('[POST] /companies/:id/integrations/:provider - should return 400 when provider is invalid', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const requestData = {
      action: 'test-action',
      params: {},
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations/invalid-provider`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(requestData)
      .expect(400);
  });

  test('[POST] /companies/:id/integrations/:provider - should return 400 when action is missing', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const invalidData = {
      params: { test: 'data' },
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations/ifood`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(invalidData)
      .expect(400);
  });

  test('[POST] /companies/:id/integrations/:provider - should return 401 when not authenticated', async () => {
    const company = await companyFactory.makePrismaCompany();

    const requestData = {
      action: 'sync-orders',
      params: { limit: 50 },
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations/foody-delivery`)
      .send(requestData)
      .expect(401);
  });

  test('[POST] /companies/:id/integrations/:provider - should work with all supported providers', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const providers = [
      'ifood',
      'bling-orders',
      'bling-inventory',
      'foody-delivery',
    ];

    for (const provider of providers) {
      const requestData = {
        action: 'test-action',
        params: { test: 'data' },
      };

      const response = await request(app.getHttpServer())
        .post(`/companies/${company.id.toString()}/integrations/${provider}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(requestData)
        .expect(200);

      expect(response.body).toEqual({
        success: expect.any(Boolean),
      });
    }
  });
});
