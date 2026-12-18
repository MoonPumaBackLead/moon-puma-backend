import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class CreatePaymentSessionDto {
  @ApiProperty({
    description: 'Признак продления подписки',
    example: true
  })
  @IsBoolean()
  renewal: boolean;
}
