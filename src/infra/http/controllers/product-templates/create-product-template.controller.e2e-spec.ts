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

describe('Create ProductTemplate (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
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
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /product-templates', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/product-templates')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'My ProductTemplate',
        sequence: 1,
        standard_price: 1,
      });

    expect(response.statusCode).toBe(201);

    const productTemplateOnDatabase = await prisma.productTemplate.findFirst({
      where: {
        name: 'My ProductTemplate',
      },
    });

    expect(productTemplateOnDatabase).toBeTruthy();
  });
});
