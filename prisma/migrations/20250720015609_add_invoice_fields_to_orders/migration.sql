-- CreateEnum
CREATE TYPE "OrderInvoiceStatus" AS ENUM ('PENDING', 'PROCESSING', 'ISSUED', 'CANCELLED', 'ERROR');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "invoice_cancelled_at" TIMESTAMP(3),
ADD COLUMN     "invoice_id" TEXT,
ADD COLUMN     "invoice_issued_at" TIMESTAMP(3),
ADD COLUMN     "invoice_status" "OrderInvoiceStatus";
