/**
 * Migration Script: Metadata -> Integrations
 *
 * This script migrates existing integration configurations from the Metadata table
 * to the new Integrations table.
 *
 * Run with: npx ts-node prisma/scripts/migrate-metadata-to-integrations.ts
 *
 * What it does:
 * 1. Migrates iFood and Foody integrations 1:1
 * 2. Merges Bling integrations (bling-orders, bling-inventory, bling-invoice) into a single integration with modules
 * 3. Links existing orders to their respective integrations
 */

import { IntegrationStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface MetadataRecord {
  id: string;
  code: string;
  provider: string;
  meta: Record<string, any>;
  company_id: string | null;
  expires_at: Date | null;
  created_at: Date;
}

async function migrateMetadataToIntegrations() {
  console.log('Starting migration: Metadata -> Integrations\n');

  // 1. Migrate iFood integrations (1:1)
  console.log('=== Migrating iFood integrations ===');
  const ifoodMetadatas = await prisma.metadata.findMany({
    where: {
      code: 'ifood-integration',
      company_id: { not: null },
    },
  });

  console.log(`Found ${ifoodMetadatas.length} iFood integrations`);

  for (const metadata of ifoodMetadatas) {
    const meta = metadata.meta as Record<string, any>;
    const externalId = meta.ifoodId || null;

    // Check if integration already exists
    const existing = externalId
      ? await prisma.integration.findFirst({
          where: { external_id: externalId, provider: 'ifood' },
        })
      : null;

    if (existing) {
      console.log(`  - Skipping iFood ${externalId} (already exists)`);
      continue;
    }

    const integration = await prisma.integration.create({
      data: {
        name: `iFood - ${meta.ifoodId || 'Principal'}`,
        provider: 'ifood',
        status: IntegrationStatus.ACTIVE,
        credentials: meta,
        external_id: externalId,
        company_id: metadata.company_id!,
        expires_at: metadata.expires_at,
        created_at: metadata.created_at,
      },
    });

    console.log(
      `  - Migrated iFood integration for company ${metadata.company_id}`,
    );

    // Link existing orders to this integration
    const ordersUpdated = await prisma.order.updateMany({
      where: {
        company_id: metadata.company_id!,
        provider: 'IFOOD',
        integration_id: null,
      },
      data: { integration_id: integration.id },
    });

    if (ordersUpdated.count > 0) {
      console.log(`    -> Linked ${ordersUpdated.count} orders`);
    }
  }

  // 2. Migrate Foody Delivery integrations (1:1)
  console.log('\n=== Migrating Foody Delivery integrations ===');
  const foodyMetadatas = await prisma.metadata.findMany({
    where: {
      code: 'foody-delivery',
      company_id: { not: null },
    },
  });

  console.log(`Found ${foodyMetadatas.length} Foody Delivery integrations`);

  for (const metadata of foodyMetadatas) {
    const meta = metadata.meta as Record<string, any>;
    const externalId = meta.webhook || null;

    // Check if integration already exists
    const existing = externalId
      ? await prisma.integration.findFirst({
          where: { external_id: externalId, provider: 'foody-delivery' },
        })
      : null;

    if (existing) {
      console.log(`  - Skipping Foody ${externalId} (already exists)`);
      continue;
    }

    await prisma.integration.create({
      data: {
        name: 'Foody Delivery - Principal',
        provider: 'foody-delivery',
        status: IntegrationStatus.ACTIVE,
        credentials: meta,
        external_id: externalId,
        company_id: metadata.company_id!,
        expires_at: metadata.expires_at,
        created_at: metadata.created_at,
      },
    });

    console.log(
      `  - Migrated Foody Delivery integration for company ${metadata.company_id}`,
    );
  }

  // 3. Migrate Bling integrations (merge 3 into 1 per company)
  console.log('\n=== Migrating Bling integrations ===');
  const blingMetadatas = await prisma.metadata.findMany({
    where: {
      code: { in: ['bling-orders', 'bling-inventory', 'bling-invoice'] },
      company_id: { not: null },
    },
    orderBy: { created_at: 'asc' },
  });

  console.log(`Found ${blingMetadatas.length} Bling integration records`);

  // Group by company_id
  const blingByCompany = new Map<string, MetadataRecord[]>();
  for (const m of blingMetadatas) {
    if (!m.company_id) continue;
    const list = blingByCompany.get(m.company_id) || [];
    list.push(m as MetadataRecord);
    blingByCompany.set(m.company_id, list);
  }

  console.log(`Processing ${blingByCompany.size} companies with Bling`);

  for (const [companyId, metadatas] of blingByCompany) {
    // Get base credentials from the first metadata
    const baseMeta = metadatas[0].meta;

    // Collect enabled modules
    const modules: string[] = [];
    let metaMerge = {};
    for (const m of metadatas) {
      metaMerge = { ...metaMerge, ...m.meta };
      if (m.code === 'bling-orders') modules.push('orders');
      if (m.code === 'bling-inventory') modules.push('inventory');
      if (m.code === 'bling-invoice') modules.push('invoice');
    }

    const externalId = baseMeta.clientId || null;

    // Check if integration already exists
    const existing = await prisma.integration.findFirst({
      where: { company_id: companyId, provider: 'bling' },
    });

    if (existing) {
      console.log(
        `  - Skipping Bling for company ${companyId} (already exists)`,
      );
      continue;
    }

    await prisma.integration.create({
      data: {
        name: 'Bling - Principal',
        provider: 'bling',
        status: IntegrationStatus.ACTIVE,
        credentials: {
          ...metaMerge,
          ...baseMeta,
          modules: modules,
        },
        external_id: externalId,
        company_id: companyId,
        created_at: metadatas[0].created_at,
      },
    });

    console.log(
      `  - Migrated Bling integration for company ${companyId} with modules: ${modules.join(', ')}`,
    );
  }

  console.log('\n=== Migration Summary ===');
  const integrationCount = await prisma.integration.count();
  console.log(`Total integrations created: ${integrationCount}`);

  const linkedOrders = await prisma.order.count({
    where: { integration_id: { not: null } },
  });
  console.log(`Orders linked to integrations: ${linkedOrders}`);
}

async function main() {
  try {
    await migrateMetadataToIntegrations();
    console.log('\nMigration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
