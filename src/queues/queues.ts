import { DKIMModule } from './dkim/dkim.module';
import { QuotaModule } from './quota/quota.module';

export const queues = [QuotaModule, DKIMModule];
