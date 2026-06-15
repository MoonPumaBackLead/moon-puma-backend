-- DropIndex
DROP INDEX "User_login_key";

-- AlterTable
ALTER TABLE "ConfirmationData" ALTER COLUMN "confirmationCode" DROP NOT NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP NOT NULL;

-- CreateTable
CREATE TABLE "GoggleOAuth" (
    "sub" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "userId" UUID,

    CONSTRAINT "GoggleOAuth_pkey" PRIMARY KEY ("sub")
);

-- CreateIndex
CREATE UNIQUE INDEX "GoggleOAuth_userId_key" ON "GoggleOAuth"("userId");

-- AddForeignKey
ALTER TABLE "GoggleOAuth" ADD CONSTRAINT "GoggleOAuth_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
