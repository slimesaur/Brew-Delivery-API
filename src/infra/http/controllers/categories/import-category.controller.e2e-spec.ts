import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { AppErrorFilter } from '@/infra/errors/app-error-filter';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UserFactory } from 'test/factories/make-user';

describe('Import Category (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userFactory: UserFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [UserFactory],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalFilters(new AppErrorFilter());

    prisma = moduleRef.get(PrismaService);
    userFactory = moduleRef.get(UserFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test('[POST] /categories/import', async () => {
    const user = await userFactory.makePrismaUser({ isAdmin: true });

    await prisma.category.create({
      data: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Old Wine Name',
        description: 'Old description',
        sequence: 1,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      },
    });

    const accessToken = jwt.sign({
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.companyId?.toString(),
    });

    const response = await request(app.getHttpServer())
      .post('/categories/import')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('file', './test/e2e/category-import.csv');

    expect(response.statusCode).toBe(201);

    // Verificar se as novas categorias foram criadas
    const newCategoriesOnDatabase = await prisma.category.findMany({
      where: {
        name: {
          in: ['Bebidas', 'Petiscos', 'Cervejas'],
        },
      },
    });

    expect(newCategoriesOnDatabase.length).toBe(3);

    console.log(newCategoriesOnDatabase);

    // Verificar se a categoria Bebidas foi criada como pai
    const bebidasCategory = newCategoriesOnDatabase.find(
      (cat) => cat.name === 'Bebidas',
    );
    expect(bebidasCategory).toBeTruthy();
    expect(bebidasCategory?.description).toBe(
      'Categoria de bebidas alcoólicas e não alcoólicas',
    );
    expect(bebidasCategory?.sequence).toBe(1);

    // Verificar se Cervejas foi criada como filha de Bebidas
    const cervejasCategory = newCategoriesOnDatabase.find(
      (cat) => cat.name === 'Cervejas',
    );
    expect(cervejasCategory).toBeTruthy();
    expect(cervejasCategory?.parent_id).toBe(bebidasCategory?.id);

    // Verificar se a categoria existente foi atualizada
    const updatedCategory = await prisma.category.findUnique({
      where: { id: '550e8400-e29b-41d4-a716-446655440000' },
    });

    expect(updatedCategory).toBeTruthy();
    expect(updatedCategory?.name).toBe('Vinhos');
    expect(updatedCategory?.description).toBe('Vinhos nacionais e importados');
    expect(updatedCategory?.sequence).toBe(2);
    expect(updatedCategory?.parent_id).toBe(bebidasCategory?.id);
  }, 100000);
});
