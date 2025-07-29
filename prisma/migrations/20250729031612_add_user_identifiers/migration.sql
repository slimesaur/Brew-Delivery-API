-- CreateTable
CREATE TABLE "user_identifiers" (
    "id" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "company_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_identifiers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_identifiers_user_id_idx" ON "user_identifiers"("user_id");

-- CreateIndex
CREATE INDEX "user_identifiers_company_id_idx" ON "user_identifiers"("company_id");

-- CreateIndex
CREATE INDEX "user_identifiers_type_value_idx" ON "user_identifiers"("type", "value");

-- CreateIndex
CREATE UNIQUE INDEX "user_identifiers_value_type_company_id_key" ON "user_identifiers"("value", "type", "company_id");

-- AddForeignKey
ALTER TABLE "user_identifiers" ADD CONSTRAINT "user_identifiers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_identifiers" ADD CONSTRAINT "user_identifiers_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
