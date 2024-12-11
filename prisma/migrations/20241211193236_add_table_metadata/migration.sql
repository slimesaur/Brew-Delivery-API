/*
  Warnings:

  - You are about to drop the column `freight` on the `companies` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "companies" DROP COLUMN "freight",
ADD COLUMN     "ifood_id" TEXT,
ADD COLUMN     "ifood_use_delivery" BOOLEAN DEFAULT false;

-- CreateTable
CREATE TABLE "metadata" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "meta" JSONB NOT NULL,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "company_id" TEXT,

    CONSTRAINT "metadata_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "metadata" ADD CONSTRAINT "metadata_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
