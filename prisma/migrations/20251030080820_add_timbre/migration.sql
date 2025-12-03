/*
  Warnings:

  - Made the column `name` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('ENABLED', 'DISABLED');

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "name" SET NOT NULL;

-- CreateTable
CREATE TABLE "timbres" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "platformName" TEXT NOT NULL,
    "platformCode" TEXT NOT NULL,
    "externalName" TEXT NOT NULL,
    "externalCode" TEXT NOT NULL,
    "gender" "Gender" NOT NULL DEFAULT 'NEUTRAL',
    "status" "Status" NOT NULL DEFAULT 'ENABLED',
    "recommended" BOOLEAN NOT NULL DEFAULT false,
    "demoUrl" TEXT NOT NULL,
    "formula" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "timbres_pkey" PRIMARY KEY ("id")
);
