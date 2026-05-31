-- CreateTable
CREATE TABLE "ConfirmationData" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "confirmationCode" TEXT NOT NULL,
    "recoveryCode" TEXT,
    "isVerified" BOOLEAN NOT NULL,
    "expiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConfirmationData_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConfirmationData_userId_key" ON "ConfirmationData"("userId");

-- AddForeignKey
ALTER TABLE "ConfirmationData" ADD CONSTRAINT "ConfirmationData_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
