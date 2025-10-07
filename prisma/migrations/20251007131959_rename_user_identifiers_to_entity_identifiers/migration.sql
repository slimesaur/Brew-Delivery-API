-- Step 1: Rename the table
ALTER TABLE "user_identifiers" RENAME TO "entity_identifiers";

-- Step 2: Make user_id nullable (preserve existing data)
ALTER TABLE "entity_identifiers" ALTER COLUMN "user_id" DROP NOT NULL;

-- Step 3: Add new columns for product_template_id and category_id
ALTER TABLE "entity_identifiers" ADD COLUMN "product_template_id" TEXT;
ALTER TABLE "entity_identifiers" ADD COLUMN "category_id" TEXT;

-- Step 4: Create new indexes
CREATE INDEX "entity_identifiers_product_template_id_idx" ON "entity_identifiers"("product_template_id");
CREATE INDEX "entity_identifiers_category_id_idx" ON "entity_identifiers"("category_id");

-- Step 5: Add foreign key constraints
ALTER TABLE "entity_identifiers" ADD CONSTRAINT "entity_identifiers_product_template_id_fkey"
  FOREIGN KEY ("product_template_id") REFERENCES "product_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "entity_identifiers" ADD CONSTRAINT "entity_identifiers_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Note: The unique constraint and other indexes are already in place and will continue to work with the renamed table
