import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateOrUpdatePostDto {
  @ApiProperty({
    description: 'Описание поста',
    maxLength: 500,
    example: 'Мой первый пост'
  })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  description: string;
}
