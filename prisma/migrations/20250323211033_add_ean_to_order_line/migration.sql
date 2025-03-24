-- AlterTable
ALTER TABLE "order_lines" ADD COLUMN     "ean" TEXT,
ALTER COLUMN "sku" DROP NOT NULL;
