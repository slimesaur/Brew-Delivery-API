import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CategoryFactory } from 'test/factories/make-category';
import { UserFactory } from 'test/factories/make-user';

describe('Create Category (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [CategoryFactory, UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /categories', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    let response = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'My Category',
        sequence: 1,
      });

    expect(response.statusCode).toBe(201);

    const categoryOnDatabase = await prisma.category.findFirst({
      where: {
        name: 'My Category',
      },
    });

    expect(categoryOnDatabase).toBeTruthy();

    response = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'My Category 2',
        sequence: 1,
        parent_id: categoryOnDatabase?.id,
      });

    expect(response.statusCode).toBe(201);

    const categoryOnDatabase2 = await prisma.category.findFirst({
      where: {
        name: 'My Category 2',
      },
    });

    expect(categoryOnDatabase2).toBeTruthy();
  });
});
