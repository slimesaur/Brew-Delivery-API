import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory, UserFactory } from 'test/factories';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

describe('GenerateCompanyIntegrationAuthUrlController (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwt: JwtService;

  let userFactory: UserFactory;
  let companyFactory: CompanyFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
    }).compile();

    app = moduleRef.createNestApplication();

    prisma = moduleRef.get(PrismaService);
    jwt = moduleRef.get(JwtService);

    userFactory = new UserFactory(prisma);
    companyFactory = new CompanyFactory(prisma);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('[GET] /companies/:id/integrations/:provider/authorize', async () => {
    const user = await userFactory.makePrismaUser({
      role: 'admin',
    });

    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({ sub: user.id.toString() });

    const response = await request(app.getHttpServer())
      .get(
        `/companies/${company.id.toString()}/integrations/bling-orders/authorize`,
      )
      .set('Authorization', `Bearer ${accessToken}`)
      .send();

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      authUrl: expect.any(String),
    });
    expect(response.body.authUrl).toContain('bling.com.br');
  });

  it('[GET] /companies/:id/integrations/:provider/authorize - should return 404 for invalid company', async () => {
    const user = await userFactory.makePrismaUser({
      role: 'admin',
    });

    const accessToken = jwt.sign({ sub: user.id.toString() });

    const response = await request(app.getHttpServer())
      .get(
        '/companies/00000000-0000-0000-0000-000000000000/integrations/bling-orders/authorize',
      )
      .set('Authorization', `Bearer ${accessToken}`)
      .send();

    expect(response.statusCode).toBe(404);
  });

  it('[GET] /companies/:id/integrations/:provider/authorize - should return 400 for invalid provider', async () => {
    const user = await userFactory.makePrismaUser({
      role: 'admin',
    });

    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({ sub: user.id.toString() });

    const response = await request(app.getHttpServer())
      .get(
        `/companies/${company.id.toString()}/integrations/invalid-provider/authorize`,
      )
      .set('Authorization', `Bearer ${accessToken}`)
      .send();

    expect(response.statusCode).toBe(400);
  });

  it('[GET] /companies/:id/integrations/:provider/authorize - should return 401 for non-admin user', async () => {
    const user = await userFactory.makePrismaUser({
      role: 'customer',
    });

    const company = await companyFactory.makePrismaCompany();

    const accessToken = jwt.sign({ sub: user.id.toString() });

    const response = await request(app.getHttpServer())
      .get(
        `/companies/${company.id.toString()}/integrations/bling-orders/authorize`,
      )
      .set('Authorization', `Bearer ${accessToken}`)
      .send();

    expect(response.statusCode).toBe(401);
  });
});
