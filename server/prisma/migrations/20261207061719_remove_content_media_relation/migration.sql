/*
  Warnings:

  - You are about to drop the column `mediaId` on the `Content` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Content" DROP CONSTRAINT "Content_mediaId_fkey";

-- AlterTable
ALTER TABLE "Content" DROP COLUMN "mediaId";
