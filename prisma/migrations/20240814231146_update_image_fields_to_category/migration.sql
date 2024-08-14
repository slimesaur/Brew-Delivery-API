/*
 Warnings:
 
 - You are about to drop the column `attachment_id` on the `categories` table. All the data in the column will be lost.
 
 */
-- DropForeignKey
ALTER TABLE
  "categories" DROP CONSTRAINT "categories_attachment_id_fkey";

-- AlterTable
ALTER TABLE
  "categories" DROP COLUMN "attachment_id",
ADD
  COLUMN "image_id" TEXT,
ADD
  COLUMN "selected_image_id" TEXT;

-- AddForeignKey
ALTER TABLE
  "categories"
ADD
  CONSTRAINT "categories_image_id_fkey" FOREIGN KEY ("image_id") REFERENCES "attachments"("id") ON DELETE
SET
  NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE
  "categories"
ADD
  CONSTRAINT "categories_selected_image_id_fkey" FOREIGN KEY ("selected_image_id") REFERENCES "attachments"("id") ON DELETE
SET
  NULL ON UPDATE CASCADE;