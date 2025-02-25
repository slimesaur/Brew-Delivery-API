-- AlterTable
ALTER TABLE "users" ADD COLUMN     "last_purchase_date" TIMESTAMP(3),
ADD COLUMN     "total_purchases" INTEGER NOT NULL DEFAULT 0;
