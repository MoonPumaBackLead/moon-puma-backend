import { IsUUID } from 'class-validator';

export class ConfirmationCodeDto {
  @IsUUID('4')
  code!: string;
}
