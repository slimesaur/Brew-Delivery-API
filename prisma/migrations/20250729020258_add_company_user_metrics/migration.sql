-- AlterTable
ALTER TABLE "users" ADD COLUMN     "average_ticket" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "total_orders" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "company_user_metrics" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "total_orders" INTEGER NOT NULL DEFAULT 0,
    "total_purchases" INTEGER NOT NULL DEFAULT 0,
    "average_ticket" INTEGER NOT NULL DEFAULT 0,
    "last_purchase_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_user_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "company_user_metrics_user_id_idx" ON "company_user_metrics"("user_id");

-- CreateIndex
CREATE INDEX "company_user_metrics_company_id_idx" ON "company_user_metrics"("company_id");

-- CreateIndex
CREATE UNIQUE INDEX "company_user_metrics_user_id_company_id_key" ON "company_user_metrics"("user_id", "company_id");

-- AddForeignKey
ALTER TABLE "company_user_metrics" ADD CONSTRAINT "company_user_metrics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_user_metrics" ADD CONSTRAINT "company_user_metrics_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
