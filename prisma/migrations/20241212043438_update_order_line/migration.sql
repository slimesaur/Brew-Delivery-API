-- DropForeignKey
ALTER TABLE "order_lines" DROP CONSTRAINT "order_lines_product_id_fkey";

-- AlterTable
ALTER TABLE "order_lines" ADD COLUMN     "meta" JSONB,
ALTER COLUMN "product_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
