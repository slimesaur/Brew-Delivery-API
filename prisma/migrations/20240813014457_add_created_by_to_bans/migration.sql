/*
  Warnings:

  - Added the required column `created_by` to the `bans` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "bans" ADD COLUMN     "created_by" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "bans" ADD CONSTRAINT "bans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
