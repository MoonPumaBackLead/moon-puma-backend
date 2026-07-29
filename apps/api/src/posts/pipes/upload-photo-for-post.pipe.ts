import { HttpStatus, ParseFilePipeBuilder, PipeTransform } from '@nestjs/common';

const MAX_FILE_SIZE_MB = (mb) => mb * 1024 * 1024;

export const uploadPhotoForPostPipe: PipeTransform = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /^image\/(png|jpeg)$/
  })
  .addMaxSizeValidator({
    maxSize: MAX_FILE_SIZE_MB(20)
  })
  .build({
    errorHttpStatusCode: HttpStatus.BAD_REQUEST
  });

export const uploadPhotoForAvatarPipe: PipeTransform = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /^image\/(png|jpeg)$/
  })
  .addMaxSizeValidator({
    maxSize: MAX_FILE_SIZE_MB(10)
  })
  .build({
    errorHttpStatusCode: HttpStatus.BAD_REQUEST
  });
