/*
  Warnings:

  - Added the required column `address_num` to the `companies` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "address_num" TEXT NOT NULL;
