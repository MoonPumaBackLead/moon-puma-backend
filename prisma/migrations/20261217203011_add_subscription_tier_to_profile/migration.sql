-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "subscriptionExpiresAt" TIMESTAMP(3),
ADD COLUMN     "subscriptionTier" "ProfileType";
