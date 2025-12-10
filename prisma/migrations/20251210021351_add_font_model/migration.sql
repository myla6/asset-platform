-- CreateTable
CREATE TABLE "fonts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cssFamily" TEXT NOT NULL,
    "baseSize" INTEGER NOT NULL DEFAULT 14,
    "fontWeight" TEXT NOT NULL DEFAULT '400',
    "previewText" TEXT NOT NULL DEFAULT '',
    "status" "Status" NOT NULL DEFAULT 'ENABLED',
    "sort" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "fonts_pkey" PRIMARY KEY ("id")
);
