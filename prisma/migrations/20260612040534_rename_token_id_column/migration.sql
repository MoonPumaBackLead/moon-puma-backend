/*
  Warnings:

  - You are about to drop the column `tokenId` on the `Session` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[tokenPairId]` on the table `Session` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `tokenPairId` to the `Session` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Session" DROP CONSTRAINT "Session_userId_fkey";

-- DropIndex
DROP INDEX "Session_tokenId_key";

-- AlterTable
ALTER TABLE "Session" DROP COLUMN "tokenId",
ADD COLUMN     "tokenPairId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenPairId_key" ON "Session"("tokenPairId");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
