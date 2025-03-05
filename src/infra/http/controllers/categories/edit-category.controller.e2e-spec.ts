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

describe('Edit Category (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let categoryFactory: CategoryFactory;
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
    categoryFactory = moduleRef.get(CategoryFactory);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[PATCH] /categories/:id - JSON Request', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const category = await categoryFactory.makePrismaCategory({
      imageId: null,
      parentId: null,
      selectedImageId: null,
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const name = (category.props.name += ' - Edited');

    const response = await request(app.getHttpServer())
      .patch(`/categories/${category.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name,
      });

    expect(response.statusCode).toBe(200);

    const categoryOnDatabase = await prisma.category.findUnique({
      where: {
        id: category.id.toString(),
      },
    });

    expect(categoryOnDatabase?.name).toBe(name);
  });

  test('[PATCH] /categories/:id - FormData Request', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const category = await categoryFactory.makePrismaCategory({
      imageId: null,
      parentId: null,
      selectedImageId: null,
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const name = (category.props.name += ' - Edited 2');

    const response = await request(app.getHttpServer())
      .patch(`/categories/${category.id.toString()}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .field('name', name)
      .attach('image', './test/e2e/sample-upload.png');

    expect(response.statusCode).toBe(200);

    const categoryOnDatabase = await prisma.category.findUnique({
      where: {
        id: category.id.toString(),
      },
    });

    expect(categoryOnDatabase?.name).toBe(name);
    expect(categoryOnDatabase?.image_id).toBeTruthy();
  });
});
