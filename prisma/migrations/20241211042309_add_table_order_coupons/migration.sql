/*
  Warnings:

  - You are about to drop the `_CouponToOrder` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_CouponToOrder" DROP CONSTRAINT "_CouponToOrder_A_fkey";

-- DropForeignKey
ALTER TABLE "_CouponToOrder" DROP CONSTRAINT "_CouponToOrder_B_fkey";

-- DropTable
DROP TABLE "_CouponToOrder";

-- CreateTable
CREATE TABLE "order_coupons" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "coupon_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "applied_by" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_coupons_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "order_coupons" ADD CONSTRAINT "order_coupons_applied_by_fkey" FOREIGN KEY ("applied_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_coupons" ADD CONSTRAINT "order_coupons_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_coupons" ADD CONSTRAINT "order_coupons_coupon_id_fkey" FOREIGN KEY ("coupon_id") REFERENCES "coupons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
