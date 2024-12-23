-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "display_id" TEXT;

-- CreateTable
CREATE TABLE "sequences" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT,
    "prefix" TEXT,
    "suffix" TEXT,
    "value" INTEGER NOT NULL DEFAULT 1,
    "company_id" TEXT NOT NULL,

    CONSTRAINT "sequences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sequences_key_company_id_key" ON "sequences"("key", "company_id");

-- AddForeignKey
ALTER TABLE "sequences" ADD CONSTRAINT "sequences_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
