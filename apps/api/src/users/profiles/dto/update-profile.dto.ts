import { IsDate, IsOptional, IsString, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({
    description: 'Имя'
  })
  @IsString()
  @Matches(/^[A-Za-zА-Яа-я]{1,50}$/)
  firstName: string;

  @ApiProperty({
    description: 'Фамилия'
  })
  @IsString()
  @Matches(/^[A-Za-zА-Яа-я]{1,50}$/)
  lastName: string;

  @ApiProperty({
    description: 'Новый никнейм',
    required: false
  })
  @IsString()
  @IsOptional()
  @Matches(/^[\w-_]{6,30}$/)
  newUsername: string;

  @ApiProperty({
    description: 'Дата рождения',
    required: false
  })
  @IsDate()
  @IsOptional()
  dateOfBirth: Date;

  @ApiProperty({
    description: 'Страна проживания',
    required: false
  })
  @IsString()
  @IsOptional()
  country: string;

  @ApiProperty({
    description: 'Город проживания',
    required: false
  })
  @IsString()
  @IsOptional()
  city: string;

  @ApiProperty({
    description: 'Обо мне',
    required: false
  })
  @IsString()
  @IsOptional()
  @Length(0, 200)
  aboutMe: string;
}
