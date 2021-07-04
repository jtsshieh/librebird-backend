import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { PrismaModule } from '@librebird/prisma';
import { DkimQueueModule } from '@librebird/queues';
import { BotServiceModule } from '@librebird/bot-service';

@Module({
	imports: [
		PrismaModule,
		forwardRef(() => InfractionsModule),
		DkimQueueModule,
		BotServiceModule,
	],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
