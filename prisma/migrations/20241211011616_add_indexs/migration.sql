-- CreateIndex
CREATE INDEX "categories_parent_id_idx" ON "categories"("parent_id");

-- CreateIndex
CREATE INDEX "categories_image_id_idx" ON "categories"("image_id");

-- CreateIndex
CREATE INDEX "categories_selected_image_id_idx" ON "categories"("selected_image_id");

-- CreateIndex
CREATE INDEX "companies_city_state_country_idx" ON "companies"("city", "state", "country");

-- CreateIndex
CREATE INDEX "companies_latitude_longitude_idx" ON "companies"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "coupons_expires_at_idx" ON "coupons"("expires_at");

-- CreateIndex
CREATE INDEX "freights_max_distance_idx" ON "freights"("max_distance");

-- CreateIndex
CREATE INDEX "freights_company_id_idx" ON "freights"("company_id");

-- CreateIndex
CREATE INDEX "notifications_recipient_id_idx" ON "notifications"("recipient_id");

-- CreateIndex
CREATE INDEX "notifications_read_at_idx" ON "notifications"("read_at");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE INDEX "orders_updated_at_idx" ON "orders"("updated_at");

-- CreateIndex
CREATE INDEX "orders_company_id_idx" ON "orders"("company_id");

-- CreateIndex
CREATE INDEX "orders_client_id_idx" ON "orders"("client_id");

-- CreateIndex
CREATE INDEX "payments_status_idx" ON "payments"("status");

-- CreateIndex
CREATE INDEX "payments_method_idx" ON "payments"("method");

-- CreateIndex
CREATE INDEX "payments_order_id_idx" ON "payments"("order_id");

-- CreateIndex
CREATE INDEX "product_products_company_id_idx" ON "product_products"("company_id");

-- CreateIndex
CREATE INDEX "product_products_product_id_idx" ON "product_products"("product_id");

-- CreateIndex
CREATE INDEX "users_phone_idx" ON "users"("phone");

-- CreateIndex
CREATE INDEX "users_company_id_idx" ON "users"("company_id");
