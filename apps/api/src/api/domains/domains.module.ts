import { Module } from '@nestjs/common';
import { DomainsService } from './domains.service';
import { PrismaModule } from '@librebird/prisma';
import { DomainsController } from './domains.controller';
import { DkimQueueLoader } from '@librebird/queues';
import { BotModule } from '@librebird/microservices';

@Module({
	controllers: [DomainsController],
	imports: [PrismaModule, DkimQueueLoader, BotModule],
	providers: [DomainsService],
	exports: [DomainsService],
})
export class DomainsModule { }
