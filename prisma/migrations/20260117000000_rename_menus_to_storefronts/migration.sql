-- Rename table from menus to storefronts
ALTER TABLE "menus" RENAME TO "storefronts";

-- Rename indexes (PostgreSQL automatically updates constraint references)
ALTER INDEX "menus_company_id_idx" RENAME TO "storefronts_company_id_idx";
ALTER INDEX "menus_slug_idx" RENAME TO "storefronts_slug_idx";
ALTER INDEX "menus_domain_idx" RENAME TO "storefronts_domain_idx";
ALTER INDEX "menus_domain_key" RENAME TO "storefronts_domain_key";
ALTER INDEX "menus_slug_key" RENAME TO "storefronts_slug_key";
ALTER INDEX "menus_pkey" RENAME TO "storefronts_pkey";
