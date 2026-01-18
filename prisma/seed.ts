import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

import { hash } from 'bcryptjs';
import { cpf } from 'cpf-cnpj-validator';

// Lista de categorias com IDs fixos
const categoriesList = [
  {
    id: 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
    name: 'Bebidas',
    description: 'Todas as bebidas',
    sequence: 1,
    parentName: null,
  },
  {
    id: 'b2c3d4e5-f6a7-4b5c-9d0e-1f2a3b4c5d6e',
    name: 'Cervejas',
    description: 'Cervejas nacionais e importadas',
    sequence: 2,
    parentName: 'Bebidas',
  },
  {
    id: 'c3d4e5f6-a7b8-4c5d-0e1f-2a3b4c5d6e7f',
    name: 'Vinhos',
    description: 'Vinhos tintos, brancos e rosés',
    sequence: 3,
    parentName: 'Bebidas',
  },
  {
    id: 'd4e5f6a7-b8c9-4d5e-1f2a-3b4c5d6e7f8a',
    name: 'Destilados',
    description: 'Whisky, vodka, gin e outros destilados',
    sequence: 4,
    parentName: 'Bebidas',
  },
  {
    id: 'e5f6a7b8-c9d0-4e5f-2a3b-4c5d6e7f8a9b',
    name: 'Refrigerantes',
    description: 'Refrigerantes diversos',
    sequence: 5,
    parentName: 'Bebidas',
  },
  {
    id: 'f6a7b8c9-d0e1-4f5a-3b4c-5d6e7f8a9b0c',
    name: 'Águas',
    description: 'Águas minerais e com gás',
    sequence: 6,
    parentName: 'Bebidas',
  },
  {
    id: 'a7b8c9d0-e1f2-4a5b-4c5d-6e7f8a9b0c1d',
    name: 'Energéticos',
    description: 'Bebidas energéticas',
    sequence: 7,
    parentName: 'Bebidas',
  },
  {
    id: 'b8c9d0e1-f2a3-4b5c-5d6e-7f8a9b0c1d2e',
    name: 'Sucos',
    description: 'Sucos naturais e industrializados',
    sequence: 8,
    parentName: 'Bebidas',
  },
  {
    id: 'c9d0e1f2-a3b4-4c5d-6e7f-8a9b0c1d2e3f',
    name: 'Snacks',
    description: 'Petiscos e salgadinhos',
    sequence: 9,
    parentName: null,
  },
  {
    id: 'd0e1f2a3-b4c5-4d5e-7f8a-9b0c1d2e3f4a',
    name: 'Acessórios',
    description: 'Copos, abridor e outros acessórios',
    sequence: 10,
    parentName: null,
  },
];

// Lista de produtos com IDs fixos
const productsList = [
  {
    id: 'e1f2a3b4-c5d6-4e5f-8a9b-0c1d2e3f4a5b',
    name: 'Cerveja Pilsen Lata 350ml',
    sku: 'BRW-CERVEJA-001',
    ean: '7891234567890',
    description: 'Cerveja Pilsen tradicional em lata de 350ml',
    standardPrice: 450, // R$ 4,50
    categoryName: 'Cervejas',
    sequence: 1,
  },
  {
    id: 'f2a3b4c5-d6e7-4f5a-9b0c-1d2e3f4a5b6c',
    name: 'Cerveja IPA Garrafa 600ml',
    sku: 'BRW-CERVEJA-002',
    ean: '7891234567891',
    description: 'Cerveja IPA artesanal garrafa 600ml',
    standardPrice: 1890, // R$ 18,90
    categoryName: 'Cervejas',
    sequence: 2,
  },
  {
    id: 'a3b4c5d6-e7f8-4a5b-0c1d-2e3f4a5b6c7d',
    name: 'Vinho Tinto Malbec 750ml',
    sku: 'BRW-VINHO-001',
    ean: '7891234567892',
    description: 'Vinho tinto argentino Malbec 750ml',
    standardPrice: 4990, // R$ 49,90
    categoryName: 'Vinhos',
    sequence: 3,
  },
  {
    id: 'b4c5d6e7-f8a9-4b5c-1d2e-3f4a5b6c7d8e',
    name: 'Whisky Escocês 12 Anos 1L',
    sku: 'BRW-DEST-001',
    ean: '7891234567893',
    description: 'Whisky escocês envelhecido 12 anos',
    standardPrice: 15990, // R$ 159,90
    categoryName: 'Destilados',
    sequence: 4,
  },
  {
    id: 'c5d6e7f8-a9b0-4c5d-2e3f-4a5b6c7d8e9f',
    name: 'Refrigerante Cola 2L',
    sku: 'BRW-REFRI-001',
    ean: '7891234567894',
    description: 'Refrigerante sabor cola 2 litros',
    standardPrice: 890, // R$ 8,90
    categoryName: 'Refrigerantes',
    sequence: 5,
  },
  {
    id: 'd6e7f8a9-b0c1-4d5e-3f4a-5b6c7d8e9f0a',
    name: 'Água Mineral Sem Gás 500ml',
    sku: 'BRW-AGUA-001',
    ean: '7891234567895',
    description: 'Água mineral natural sem gás',
    standardPrice: 250, // R$ 2,50
    categoryName: 'Águas',
    sequence: 6,
  },
  {
    id: 'e7f8a9b0-c1d2-4e5f-4a5b-6c7d8e9f0a1b',
    name: 'Energético Lata 250ml',
    sku: 'BRW-ENERG-001',
    ean: '7891234567896',
    description: 'Bebida energética lata 250ml',
    standardPrice: 690, // R$ 6,90
    categoryName: 'Energéticos',
    sequence: 7,
  },
  {
    id: 'f8a9b0c1-d2e3-4f5a-5b6c-7d8e9f0a1b2c',
    name: 'Suco de Laranja Natural 1L',
    sku: 'BRW-SUCO-001',
    ean: '7891234567897',
    description: 'Suco de laranja 100% natural',
    standardPrice: 1290, // R$ 12,90
    categoryName: 'Sucos',
    sequence: 8,
  },
  {
    id: 'a9b0c1d2-e3f4-4a5b-6c7d-8e9f0a1b2c3d',
    name: 'Amendoim Japonês 200g',
    sku: 'BRW-SNACK-001',
    ean: '7891234567898',
    description: 'Amendoim japonês tradicional 200g',
    standardPrice: 890, // R$ 8,90
    categoryName: 'Snacks',
    sequence: 9,
  },
  {
    id: 'b0c1d2e3-f4a5-4b5c-7d8e-9f0a1b2c3d4e',
    name: 'Abridor de Garrafa Inox',
    sku: 'BRW-ACESS-001',
    ean: '7891234567899',
    description: 'Abridor de garrafas em aço inoxidável',
    standardPrice: 1990, // R$ 19,90
    categoryName: 'Acessórios',
    sequence: 10,
  },
];

// Horário de funcionamento padrão (seg-sex 9h-22h, sab 10h-22h, dom 12h-20h)
const defaultOperatingHours = {
  daysOfWeek: {
    mon: [{ startHour: 9, startMin: 0, endHour: 22, endMin: 0 }],
    tue: [{ startHour: 9, startMin: 0, endHour: 22, endMin: 0 }],
    wed: [{ startHour: 9, startMin: 0, endHour: 22, endMin: 0 }],
    thu: [{ startHour: 9, startMin: 0, endHour: 22, endMin: 0 }],
    fri: [{ startHour: 9, startMin: 0, endHour: 22, endMin: 0 }],
    sat: [{ startHour: 10, startMin: 0, endHour: 22, endMin: 0 }],
    sun: [{ startHour: 12, startMin: 0, endHour: 20, endMin: 0 }],
  },
};

// Horário 24h (todos os dias)
const operatingHours24h = {
  daysOfWeek: {
    mon: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    tue: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    wed: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    thu: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    fri: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    sat: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
    sun: [{ startHour: 0, startMin: 0, endHour: 23, endMin: 59 }],
  },
};

// Configuração de pagamentos padrão (todos os métodos habilitados)
const defaultPaymentSettings = {
  methods: {
    PIX: { enabled: true },
    CREDIT_CARD: { enabled: true },
    DEBIT_CARD: { enabled: true },
    CASH: { enabled: true },
    MEAL_VOUCHER: { enabled: false },
    FOOD_VOUCHER: { enabled: false },
  },
  defaultMethod: 'PIX',
};

// Configuração de pagamentos completa (inclui vouchers)
const fullPaymentSettings = {
  methods: {
    PIX: { enabled: true },
    CREDIT_CARD: { enabled: true },
    DEBIT_CARD: { enabled: true },
    CASH: { enabled: true },
    MEAL_VOUCHER: { enabled: true },
    FOOD_VOUCHER: { enabled: true },
  },
  defaultMethod: 'PIX',
};

// Lista de empresas com IDs fixos
const companiesList = [
  {
    id: 'f1a2b3c4-d5e6-4f5a-9b0c-1d2e3f4a5b6c',
    shortName: 'BREW',
    name: 'Brew',
    cnpj: '12345678000190',
    phone: '+5541999887766',
    email: 'contato@brewcenter.com.br',
    address: 'Rua das Cervejarias',
    addressNum: '100',
    neighborhood: 'Centro',
    city: 'Curitiba',
    state: 'PR',
    country: 'Brasil',
    postalCode: '80010000',
    latitude: -25.4284,
    longitude: -49.2733,
    tax: 1000, // 10%
    isOpen: true,
    operatingHours: operatingHours24h,
    paymentSettings: fullPaymentSettings,
  },
  {
    id: 'a2b3c4d5-e6f7-4a5b-0c1d-2e3f4a5b6c7d',
    shortName: 'ADAGA',
    name: 'Adega Premium',
    cnpj: '98765432000111',
    phone: '+5541988776655',
    email: 'vendas@adegapremium.com.br',
    address: 'Avenida do Vinho',
    addressNum: '500',
    neighborhood: 'Batel',
    city: 'Curitiba',
    state: 'PR',
    country: 'Brasil',
    postalCode: '80420000',
    latitude: -25.4372,
    longitude: -49.2789,
    tax: 1200, // 12%
    isOpen: true,
    operatingHours: defaultOperatingHours,
    paymentSettings: defaultPaymentSettings,
  },
  {
    id: 'b3c4d5e6-f7a8-4b5c-1d2e-3f4a5b6c7d8e',
    shortName: 'EXPR',
    name: 'Express Drinks',
    cnpj: '11223344000155',
    phone: '+5541977665544',
    email: 'pedidos@expressdrinks.com.br',
    address: 'Rua do Comércio',
    addressNum: '250',
    neighborhood: 'Água Verde',
    city: 'Curitiba',
    state: 'PR',
    country: 'Brasil',
    postalCode: '80240000',
    latitude: -25.4489,
    longitude: -49.2567,
    tax: 800, // 8%
    isOpen: true,
    operatingHours: defaultOperatingHours,
    paymentSettings: defaultPaymentSettings,
  },
];

// Lista de storefronts com IDs fixos
const storefrontsList = [
  {
    id: 'd1e2f3a4-b5c6-4d5e-9f0a-1b2c3d4e5f6a',
    domain: 'localhost:3000',
    slug: 'brew-center',
    companyId: 'f1a2b3c4-d5e6-4f5a-9b0c-1d2e3f4a5b6c', // BREW
    theme: {
      name: 'Brew Center',
      primaryColor: '#FF6B00',
      secondaryColor: '#1A1A1A',
      backgroundColor: '#FFFFFF',
      textColor: '#333333',
    },
  },
  {
    id: 'e2f3a4b5-c6d7-4e5f-0a1b-2c3d4e5f6a7b',
    domain: null,
    slug: 'adega-premium',
    companyId: 'a2b3c4d5-e6f7-4a5b-0c1d-2e3f4a5b6c7d', // ADAGA
    theme: {
      name: 'Adega Premium',
      primaryColor: '#8B0000',
      secondaryColor: '#2F2F2F',
      backgroundColor: '#F5F5F5',
      textColor: '#1A1A1A',
    },
  },
  {
    id: 'f3a4b5c6-d7e8-4f5a-1b2c-3d4e5f6a7b8c',
    domain: null,
    slug: 'express-drinks',
    companyId: 'b3c4d5e6-f7a8-4b5c-1d2e-3f4a5b6c7d8e', // EXPR
    theme: {
      name: 'Express Drinks',
      primaryColor: '#00AA00',
      secondaryColor: '#333333',
      backgroundColor: '#FFFFFF',
      textColor: '#222222',
    },
  },
];

// Configuração de freight global
const freightConfig = {
  id: 'c1d2e3f4-a5b6-4c5d-8e9f-0a1b2c3d4e5f',
  baseValue: 500, // R$ 5,00 valor base
  perKm: 150, // R$ 1,50 por km
  maxDistance: 10000, // 10km de distância máxima (em metros)
  otherValues: {
    '3': 300, // Até 1km: grátis
    '5': 500, // De 1km até 3km: R$ 1,00 por km
    '8': 800, // De 3km até 5km: R$ 1,50 por km
  },
};

async function main() {
  const password = await hash('102030', 8);

  await prisma.user.upsert({
    where: { email: 'matheuscardozo4@gmail.com' },
    update: {},
    create: {
      document: cpf.generate(false),
      email: 'matheuscardozo4@gmail.com',
      name: 'Matheus Caldeira',
      password: password,
      phone: '+5541995245271',
      is_admin: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'guilherme@brew.delivery' },
    update: {},
    create: {
      document: cpf.generate(false),
      email: 'guilherme@brew.delivery',
      name: 'Guilherme',
      password: password,
      phone: '+5541988195090',
      is_admin: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'fabricio@brew.delivery' },
    update: {},
    create: {
      document: cpf.generate(false),
      email: 'fabricio@brew.delivery',
      name: 'Fabrício',
      password: password,
      phone: '+5541988352872',
      is_admin: true,
    },
  });

  // Processar empresas
  for (const company of companiesList) {
    await prisma.company.upsert({
      where: { cnpj: company.cnpj },
      update: {
        short_name: company.shortName,
        name: company.name,
        phone: company.phone,
        email: company.email,
        address: company.address,
        address_num: company.addressNum,
        neighborhood: company.neighborhood,
        city: company.city,
        state: company.state,
        country: company.country,
        postal_code: company.postalCode,
        latitude: company.latitude,
        longitude: company.longitude,
        tax: company.tax,
        is_open: company.isOpen,
        operating_hours: company.operatingHours,
        payment_settings: company.paymentSettings,
      },
      create: {
        id: company.id,
        short_name: company.shortName,
        name: company.name,
        cnpj: company.cnpj,
        phone: company.phone,
        email: company.email,
        address: company.address,
        address_num: company.addressNum,
        neighborhood: company.neighborhood,
        city: company.city,
        state: company.state,
        country: company.country,
        postal_code: company.postalCode,
        latitude: company.latitude,
        longitude: company.longitude,
        tax: company.tax,
        is_open: company.isOpen,
        operating_hours: company.operatingHours,
        payment_settings: company.paymentSettings,
      },
    });
  }

  // Processar storefronts
  for (const storefront of storefrontsList) {
    await prisma.storefront.upsert({
      where: { id: storefront.id },
      update: {
        domain: storefront.domain,
        slug: storefront.slug,
        theme: storefront.theme,
        company_id: storefront.companyId,
      },
      create: {
        id: storefront.id,
        domain: storefront.domain,
        slug: storefront.slug,
        theme: storefront.theme,
        company_id: storefront.companyId,
        multi_store_enabled: false,
      },
    });
  }

  // Processar categorias
  const categoryMap = new Map<string, string>();

  for (const category of categoriesList) {
    const parentId = category.parentName
      ? categoryMap.get(category.parentName)
      : null;

    await prisma.category.upsert({
      where: { id: category.id },
      update: {
        name: category.name,
        description: category.description,
        sequence: category.sequence,
        parent_id: parentId,
      },
      create: {
        id: category.id,
        name: category.name,
        description: category.description,
        sequence: category.sequence,
        parent_id: parentId,
      },
    });

    categoryMap.set(category.name, category.id);
  }

  // Processar produtos
  for (const product of productsList) {
    const categoryId = categoryMap.get(product.categoryName);

    await prisma.productTemplate.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        sku: product.sku,
        ean: product.ean,
        description: product.description,
        standard_price: product.standardPrice,
        category_id: categoryId,
        sequence: product.sequence,
      },
      create: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        ean: product.ean,
        description: product.description,
        standard_price: product.standardPrice,
        category_id: categoryId,
        sequence: product.sequence,
      },
    });
  }

  // Ativar produtos para todas as empresas (ProductProduct)
  for (const company of companiesList) {
    for (const product of productsList) {
      await prisma.productProduct.upsert({
        where: {
          company_id_product_id: {
            company_id: company.id,
            product_id: product.id,
          },
        },
        update: {
          active: true,
          price: product.standardPrice,
        },
        create: {
          company_id: company.id,
          product_id: product.id,
          active: true,
          price: product.standardPrice,
        },
      });
    }
  }

  // Processar configuração de freight global
  await prisma.freight.upsert({
    where: { id: freightConfig.id },
    update: {
      base_value: freightConfig.baseValue,
      per_km: freightConfig.perKm,
      max_distance: freightConfig.maxDistance,
      other_values: freightConfig.otherValues,
    },
    create: {
      id: freightConfig.id,
      base_value: freightConfig.baseValue,
      per_km: freightConfig.perKm,
      max_distance: freightConfig.maxDistance,
      other_values: freightConfig.otherValues,
      company_id: null,
    },
  });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    await prisma.$disconnect();
    throw e;
  });
