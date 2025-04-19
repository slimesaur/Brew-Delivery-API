/*
  Warnings:

  - You are about to drop the column `foody_token` on the `companies` table. All the data in the column will be lost.
  - You are about to drop the column `foody_webhook` on the `companies` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "companies" DROP COLUMN "foody_token",
DROP COLUMN "foody_webhook";
