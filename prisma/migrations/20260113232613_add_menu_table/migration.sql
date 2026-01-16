-- CreateTable
CREATE TABLE "menus" (
    "id" TEXT NOT NULL,
    "domain" TEXT,
    "slug" TEXT NOT NULL,
    "theme" JSONB NOT NULL,
    "company_id" TEXT,
    "logo_id" TEXT,
    "small_logo_id" TEXT,
    "favicon_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "menus_domain_key" ON "menus"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "menus_slug_key" ON "menus"("slug");

-- CreateIndex
CREATE INDEX "menus_company_id_idx" ON "menus"("company_id");

-- CreateIndex
CREATE INDEX "menus_slug_idx" ON "menus"("slug");

-- CreateIndex
CREATE INDEX "menus_domain_idx" ON "menus"("domain");

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_logo_id_fkey" FOREIGN KEY ("logo_id") REFERENCES "attachments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_small_logo_id_fkey" FOREIGN KEY ("small_logo_id") REFERENCES "attachments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_favicon_id_fkey" FOREIGN KEY ("favicon_id") REFERENCES "attachments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
