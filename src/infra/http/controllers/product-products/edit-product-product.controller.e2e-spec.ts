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

describe('Edit ProductProduct (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let companyFactory: CompanyFactory;
  let productTemplateFactory: ProductTemplateFactory;
  let productProductFactory: ProductProductFactory;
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
    productProductFactory = moduleRef.get(ProductProductFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[PATCH] /product-products/:id', async () => {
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

    const productProduct = await productProductFactory.makePrismaProductProduct(
      {
        companyId: company.id,
        productTemplateId: productTemplate.id,
      },
    );

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const price = productProduct.props.price.add({ amount: 2 });

    const response = await request(app.getHttpServer())
      .patch(`/product-products/${productProduct.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        price: price.float,
      });

    expect(response.statusCode).toBe(200);

    const productProductOnDatabase = await prisma.productProduct.findUnique({
      where: {
        id: productProduct.id.toString(),
      },
    });

    expect(productProductOnDatabase?.price).toBe(price.integer);
  });
});
