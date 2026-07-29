import { IsDate, IsOptional, IsString, Length, Matches } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @Matches(/^[A-Za-zА-Яа-я]{1,50}$/)
  firstName: string;

  @IsString()
  @Matches(/^[A-Za-zА-Яа-я]{1,50}$/)
  lastName: string;

  @IsString()
  @IsOptional()
  @Matches(/^[\w-_]{6,30}$/)
  newUsername: string;

  @IsDate()
  @IsOptional()
  dateOfBirth: Date; //TODO ???

  @IsString()
  @IsOptional()
  country: string;

  @IsString()
  @IsOptional()
  city: string;

  @IsString()
  @IsOptional()
  @Length(0, 200)
  aboutMe: string;
}
