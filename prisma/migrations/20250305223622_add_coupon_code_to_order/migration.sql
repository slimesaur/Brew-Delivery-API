/*
  Warnings:

  - Added the required column `coupon_code` to the `order_coupons` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "order_coupons" ADD COLUMN     "coupon_code" TEXT NOT NULL;
