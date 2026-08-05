-- AlterTable: заменяем одиночный imageUrl на массив imageUrls (до 10 картинок на пост).
ALTER TABLE "Post" ADD COLUMN "imageUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Переносим существующие картинки в массив.
UPDATE "Post" SET "imageUrls" = ARRAY["imageUrl"] WHERE "imageUrl" IS NOT NULL;

ALTER TABLE "Post" DROP COLUMN "imageUrl";
