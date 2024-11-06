-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_open" BOOLEAN NOT NULL DEFAULT true;
