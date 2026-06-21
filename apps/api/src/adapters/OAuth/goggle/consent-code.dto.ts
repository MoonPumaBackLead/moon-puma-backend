import { IsString } from 'class-validator';

export class ConsentCodeDto {
  @IsString()
  code!: string;
}
