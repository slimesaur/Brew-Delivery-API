import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CompanyFactory } from 'test/factories/make-company';
import { ProductProductFactory } from 'test/factories/make-product-product';
import { ProductTemplateFactory } from 'test/factories/make-product-template';
import { UserFactory } from 'test/factories/make-user';

describe('Create ProductProduct (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let companyFactory: CompanyFactory;
  let productTemplateFactory: ProductTemplateFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [
        ProductProductFactory,
        UserFactory,
        CompanyFactory,
        ProductTemplateFactory,
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    companyFactory = moduleRef.get(CompanyFactory);
    productTemplateFactory = moduleRef.get(ProductTemplateFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /product-products', async () => {
    const company = await companyFactory.makePrismaCompany();
    const user = await userFactory.makePrismaUser({
      companyId: company.id,
      isEmployee: true,
    });
    const productTemplate =
      await productTemplateFactory.makePrismaProductTemplate({
        attachmentId: null,
        categoryId: null,
        subCategoryId: null,
      });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/product-products')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        product_template_id: productTemplate.id.toString(),
        price: 123,
      });

    expect(response.statusCode).toBe(201);

    const productProductOnDatabase = await prisma.productProduct.findFirst({
      where: {
        product_id: productTemplate.id.toString(),
        company_id: company.id.toString(),
      },
    });

    expect(productProductOnDatabase).toBeTruthy();
  });
});
