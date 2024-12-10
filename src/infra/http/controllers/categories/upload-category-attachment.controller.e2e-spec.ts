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

describe('Upload Category Attachment (E2E)', () => {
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

  test('[POST] /categories/:id/attachment/image', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const category = await categoryFactory.makePrismaCategory({
      imageId: null,
      selectedImageId: null,
      parentId: null,
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post(`/categories/${category.id.toString()}/attachment/image`)
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', './test/e2e/sample-upload.png');

    expect(response.statusCode).toBe(201);

    const categoryOnDatabase = await prisma.category.findUnique({
      where: {
        id: category.id.toString(),
      },
    });

    expect(categoryOnDatabase?.image_id).toBeTruthy();
  });

  test('[POST] /categories/:id/attachment/selected', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });
    const category = await categoryFactory.makePrismaCategory({
      imageId: null,
      selectedImageId: null,
      parentId: null,
      deletedAt: null,
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post(`/categories/${category.id.toString()}/attachment/selected`)
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', './test/e2e/sample-upload.png');

    expect(response.statusCode).toBe(201);

    const categoryOnDatabase = await prisma.category.findUnique({
      where: {
        id: category.id.toString(),
      },
    });

    expect(categoryOnDatabase?.selected_image_id).toBeTruthy();
  });
});
