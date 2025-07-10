import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { readFileSync } from 'fs';
import request from 'supertest';
import { UserFactory } from 'test/factories/make-user';

describe('ImportProductTemplateController (E2E)', () => {
  let app: INestApplication;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[GET] /product-templates/import', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .get('/product-templates/import')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.headers['content-disposition']).toContain(
      'attachment; filename="product-template-import.csv"',
    );

    const csvContent = response.text;
    const expectedHeaders =
      [
        '#id',
        '#name',
        '#sku',
        '#ean',
        '#description',
        '#sequence',
        '#standard_price',
        '#attachment_id',
        '#category_id',
        '#category_name',
        '#sub_category_id',
        '#sub_category_name',
      ].join(',') + '\n';

    expect(csvContent).toBe(expectedHeaders);
  });

  test('[POST] /product-templates/import', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const csvFile = readFileSync('./test/e2e/product-template-import.csv');

    await request(app.getHttpServer())
      .post('/product-templates/import')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', csvFile, 'product-template-import.csv')
      .expect(201);
  });
});
