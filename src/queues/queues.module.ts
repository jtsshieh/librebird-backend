import { Module } from '@nestjs/common';
import { DKIMModule } from './dkim/dkim.module';
import { QuotaModule } from './quota/quota.module';

@Module({ imports: [QuotaModule, DKIMModule] })
export class QueuesModule { }
