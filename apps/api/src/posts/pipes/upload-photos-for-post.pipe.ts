import { BadRequestException, HttpStatus, ParseFilePipeBuilder, PipeTransform } from '@nestjs/common';

export const MAX_IMAGES_PER_POST = 10;

const MAX_FILE_SIZE_MB = (mb: number) => mb * 1024 * 1024;

/**
 * ParseFilePipe умеет работать с массивом файлов — прогоняет валидаторы по
 * каждому элементу. Пустой массив он считает отсутствием файлов и падает
 * с `File is required`.
 */
const eachFilePipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /^image\/(png|jpeg)$/
  })
  .addMaxSizeValidator({
    maxSize: MAX_FILE_SIZE_MB(20)
  })
  .build({
    errorHttpStatusCode: HttpStatus.BAD_REQUEST
  });

/**
 * Проверяет, что к посту приложено от 1 до {@link MAX_IMAGES_PER_POST} картинок
 * и каждая из них — JPEG/PNG не больше 20 МБ.
 */
export const uploadPhotosForPostPipe: PipeTransform = {
  async transform(files: Express.Multer.File[]): Promise<Express.Multer.File[]> {
    if (Array.isArray(files) && files.length > MAX_IMAGES_PER_POST) {
      throw new BadRequestException(`Можно прикрепить не больше ${MAX_IMAGES_PER_POST} картинок`);
    }

    await eachFilePipe.transform(files);

    return files;
  }
};
