import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ProductTemplateFactory } from 'test/factories/make-product-template';
import { UserFactory } from 'test/factories/make-user';

describe('Edit ProductTemplate (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let productTemplateFactory: ProductTemplateFactory;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [ProductTemplateFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    productTemplateFactory = moduleRef.get(ProductTemplateFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[PATCH] /product-templates/:id', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const productTemplate =
      await productTemplateFactory.makePrismaProductTemplate({
        attachmentId: null,
        categoryId: null,
        subCategoryId: null,
        deletedAt: null,
      });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const name = (productTemplate.props.name += ' - Edited');

    const response = await request(app.getHttpServer())
      .patch(`/product-templates/${productTemplate.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name,
      });

    expect(response.statusCode).toBe(200);

    const productTemplateOnDatabase = await prisma.productTemplate.findUnique({
      where: {
        id: productTemplate.id.toString(),
      },
    });

    expect(productTemplateOnDatabase?.name).toBe(name);
  });
});
