import { IsString, MinLength } from 'class-validator';
import { MatchesField } from '../decorators/match.decorator';

export class ChangePasswordDto {
  @IsString()
  code!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  @MatchesField('password')
  confirmPassword!: string;
}
