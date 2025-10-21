-- AlterTable
ALTER TABLE "coupons" ADD COLUMN     "company_id" TEXT;

-- AlterTable
ALTER TABLE "entity_identifiers" RENAME CONSTRAINT "user_identifiers_pkey" TO "entity_identifiers_pkey";

-- CreateIndex
CREATE INDEX "coupons_company_id_idx" ON "coupons"("company_id");

-- RenameForeignKey
ALTER TABLE "entity_identifiers" RENAME CONSTRAINT "user_identifiers_company_id_fkey" TO "entity_identifiers_company_id_fkey";

-- RenameForeignKey
ALTER TABLE "entity_identifiers" RENAME CONSTRAINT "user_identifiers_user_id_fkey" TO "entity_identifiers_user_id_fkey";

-- AddForeignKey
ALTER TABLE "coupons" ADD CONSTRAINT "coupons_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "user_identifiers_company_id_idx" RENAME TO "entity_identifiers_company_id_idx";

-- RenameIndex
ALTER INDEX "user_identifiers_type_value_idx" RENAME TO "entity_identifiers_type_value_idx";

-- RenameIndex
ALTER INDEX "user_identifiers_user_id_idx" RENAME TO "entity_identifiers_user_id_idx";

-- RenameIndex
ALTER INDEX "user_identifiers_value_type_company_id_key" RENAME TO "entity_identifiers_value_type_company_id_key";
