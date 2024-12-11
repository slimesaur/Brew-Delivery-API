-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "external_id" TEXT;

-- CreateIndex
CREATE INDEX "orders_external_id_idx" ON "orders"("external_id");
