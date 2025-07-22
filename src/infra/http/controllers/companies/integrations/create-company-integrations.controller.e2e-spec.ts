import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { UserFactory } from 'test/factories/make-user';

describe('Create Company Integrations (E2E)', () => {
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

  test('[POST] /companies/:id/integrations - should be able to configure company integration', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const integrationData = {
      provider: 'ifood',
      configuration: {
        ifoodId: '12345',
        storeType: 'food',
        useIfoodDelivery: true,
      },
    };

    const response = await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(integrationData)
      .expect(200);

    expect(response.body).toEqual({
      success: expect.any(Boolean),
    });
  });

  test('[POST] /companies/:id/integrations - should return 404 when company does not exist', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const integrationData = {
      provider: 'bling',
      configuration: {
        clientId: 'abc123',
        clientSecret: 'secret456',
      },
    };

    await request(app.getHttpServer())
      .post('/companies/non-existing-company-id/integrations')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(integrationData)
      .expect(404);
  });

  test('[POST] /companies/:id/integrations - should return 400 when provider is invalid', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const integrationData = {
      provider: 'invalid-provider',
      configuration: {},
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(integrationData)
      .expect(400);
  });

  test('[POST] /companies/:id/integrations - should return 400 when body is invalid', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    // Missing required fields
    const invalidData = {
      provider: 'ifood',
      // configuration is missing
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(invalidData)
      .expect(400);
  });

  test('[POST] /companies/:id/integrations - should return 401 when not authenticated', async () => {
    const company = await companyFactory.makePrismaCompany();

    const integrationData = {
      provider: 'foody-delivery',
      configuration: {
        token: 'token123',
        webhook: 'https://webhook.url',
      },
    };

    await request(app.getHttpServer())
      .post(`/companies/${company.id.toString()}/integrations`)
      .send(integrationData)
      .expect(401);
  });

  test('[POST] /companies/:id/integrations - should validate all supported providers', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const providers = ['ifood', 'bling', 'foody-delivery'];

    for (const provider of providers) {
      const integrationData = {
        provider,
        configuration: { test: 'data' },
      };

      const response = await request(app.getHttpServer())
        .post(`/companies/${company.id.toString()}/integrations`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(integrationData)
        .expect(200);

      expect(response.body).toEqual({
        success: expect.any(Boolean),
      });
    }
  });
});
