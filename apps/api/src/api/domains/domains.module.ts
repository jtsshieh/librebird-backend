import { Module } from '@nestjs/common';
import { DomainsService } from './domains.service';
import { PrismaModule } from '@librebird/prisma';
import { DomainsController } from './domains.controller';
import { DkimQueueModule } from '@librebird/queues';
import { BotServiceModule } from '@librebird/bot-service';

@Module({
	controllers: [DomainsController],
	imports: [PrismaModule, DkimQueueModule, BotServiceModule],
	providers: [DomainsService],
	exports: [DomainsService],
})
export class DomainsModule { }
