import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';

describe('Fetch Nearby Companies (E2E)', () => {
  let app: INestApplication;
  let companyFactory: CompanyFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [CompanyFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    companyFactory = moduleRef.get(CompanyFactory);

    await app.init();
  });

  test('[GET] /companies/nearby', async () => {
    await companyFactory.makePrismaCompany({
      latitude: -25.311086,
      longitude: -49.2942842,
    });

    const response = await request(app.getHttpServer())
      .get(`/companies/nearby`)
      .query({
        latitude: -25.3811046,
        longitude: -49.3032487,
      })
      .send();

    expect(response.statusCode).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
  });
});
