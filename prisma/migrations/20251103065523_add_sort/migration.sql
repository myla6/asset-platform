/*
  Warnings:

  - A unique constraint covering the columns `[sort]` on the table `timbres` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "timbres" ADD COLUMN     "sort" SERIAL NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "timbres_sort_key" ON "timbres"("sort");
