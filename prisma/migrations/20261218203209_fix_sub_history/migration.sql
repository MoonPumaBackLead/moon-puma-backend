/*
  Warnings:

  - Added the required column `paymentId` to the `SubscriptionHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SubscriptionHistory" ADD COLUMN     "paymentId" TEXT NOT NULL;
