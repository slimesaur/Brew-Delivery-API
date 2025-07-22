import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { UserFactory } from 'test/factories/make-user';

describe('Get Company Integrations (E2E)', () => {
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

  test('[GET] /companies/:id/integrations - should be able to get company integrations', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const response = await request(app.getHttpServer())
      .get(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          provider: 'ifood',
          isConnected: expect.any(Boolean),
          configuration: expect.any(Object),
          connectionStatus: expect.any(String),
        }),
        expect.objectContaining({
          provider: 'bling',
          isConnected: expect.any(Boolean),
          configuration: expect.any(Object),
          connectionStatus: expect.any(String),
        }),
        expect.objectContaining({
          provider: 'foody-delivery',
          isConnected: expect.any(Boolean),
          configuration: expect.any(Object),
          connectionStatus: expect.any(String),
        }),
      ]),
    );

    expect(response.body).toHaveLength(3);
  });

  test('[GET] /companies/:id/integrations - should return 404 when company does not exist', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    await request(app.getHttpServer())
      .get('/companies/non-existing-company-id/integrations')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  test('[GET] /companies/:id/integrations - should return 401 when not authenticated', async () => {
    const company = await companyFactory.makePrismaCompany();

    await request(app.getHttpServer())
      .get(`/companies/${company.id.toString()}/integrations`)
      .expect(401);
  });

  test('[GET] /companies/:id/integrations - should work with different user roles', async () => {
    const user = await userFactory.makePrismaUser({
      isEmployee: true,
      isAdmin: false,
    });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const response = await request(app.getHttpServer())
      .get(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body).toHaveLength(3);
  });

  test('[GET] /companies/:id/integrations - should return consistent provider structure', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
    });

    const response = await request(app.getHttpServer())
      .get(`/companies/${company.id.toString()}/integrations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const integrations = response.body;

    integrations.forEach((integration: any) => {
      expect(integration).toHaveProperty('provider');
      expect(integration).toHaveProperty('isConnected');
      expect(integration).toHaveProperty('configuration');
      expect(integration).toHaveProperty('connectionStatus');

      expect(typeof integration.provider).toBe('string');
      expect(typeof integration.isConnected).toBe('boolean');
      expect(typeof integration.configuration).toBe('object');
      expect(typeof integration.connectionStatus).toBe('string');
    });

    const providerNames = integrations.map((i: any) => i.provider);
    expect(providerNames).toContain('ifood');
    expect(providerNames).toContain('bling');
    expect(providerNames).toContain('foody-delivery');
  });
});
