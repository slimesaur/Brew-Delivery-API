-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "event_name" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "json" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "ocurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_event_name" ON "events"("event_name");

-- CreateIndex
CREATE INDEX "idx_entity_id" ON "events"("entity_id");

-- CreateIndex
CREATE INDEX "idx_expires_at" ON "events"("expires_at");
