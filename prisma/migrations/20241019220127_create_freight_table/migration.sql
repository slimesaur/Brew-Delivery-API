-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "freight" JSONB;

-- CreateTable
CREATE TABLE "freights" (
    "id" TEXT NOT NULL,
    "base_value" INTEGER NOT NULL,
    "per_km" INTEGER NOT NULL,
    "max_distance" INTEGER NOT NULL,
    "other_values" JSONB NOT NULL,
    "company_id" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "freights_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "freights" ADD CONSTRAINT "freights_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
