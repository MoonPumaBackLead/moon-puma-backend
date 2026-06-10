/*
  Warnings:

  - You are about to drop the column `tokenId` on the `Session` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[tokenPairId]` on the table `Session` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Session_tokenId_key";

-- AlterTable
ALTER TABLE "Session" DROP COLUMN "tokenId",
ADD COLUMN     "tokenPairId" UUID;

-- CreateTable
CREATE TABLE "AccessTokenBlacklistTimestamp" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "logoutTimeStamp" TIMESTAMP(3),

    CONSTRAINT "AccessTokenBlacklistTimestamp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AccessTokenBlacklistTimestamp_userId_key" ON "AccessTokenBlacklistTimestamp"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenPairId_key" ON "Session"("tokenPairId");

-- AddForeignKey
ALTER TABLE "AccessTokenBlacklistTimestamp" ADD CONSTRAINT "AccessTokenBlacklistTimestamp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
