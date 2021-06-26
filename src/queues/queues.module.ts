import { Module } from '@nestjs/common';
import { DKIMQueue } from './dkim/dkim.module';
import { QuotaModule } from './quota/quota.module';

@Module({ imports: [QuotaModule, DKIMQueue] })
export class Queues { }
