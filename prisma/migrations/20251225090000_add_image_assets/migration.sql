-- CreateTable
CREATE TABLE "image_assets" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "objectKey" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "size" INTEGER NOT NULL DEFAULT 0,
  "contentType" TEXT NOT NULL DEFAULT '',
  "width" INTEGER,
  "height" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deleted" BOOLEAN NOT NULL DEFAULT FALSE,

  CONSTRAINT "image_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "image_assets_objectKey_key" ON "image_assets"("objectKey");



