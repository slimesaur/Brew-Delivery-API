/*
  Warnings:

  - Added the required column `delivery_city` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_country` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_neighborhood` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_state` to the `orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "delivery_city" TEXT NOT NULL,
ADD COLUMN     "delivery_country" TEXT NOT NULL,
ADD COLUMN     "delivery_neighborhood" TEXT NOT NULL,
ADD COLUMN     "delivery_state" TEXT NOT NULL;
