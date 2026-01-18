-- AlterTable
ALTER TABLE "companies" ADD COLUMN "operating_hours" JSONB;
ALTER TABLE "companies" ADD COLUMN "payment_settings" JSONB;

-- AlterTable
ALTER TABLE "menus" ADD COLUMN "multi_store_enabled" BOOLEAN NOT NULL DEFAULT false;
