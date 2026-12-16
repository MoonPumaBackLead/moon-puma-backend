-- CreateEnum
CREATE TYPE "ProfileType" AS ENUM ('Personal', 'Business');

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "profile" "ProfileType" NOT NULL DEFAULT 'Personal';
