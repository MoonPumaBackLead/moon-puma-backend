import { Module } from '@nestjs/common';
import { RootModule } from '@/apps/payments/src/adapters/rootModule';

@Module({
  imports: [ RootModule],
})
export class PaymentsModule {}
