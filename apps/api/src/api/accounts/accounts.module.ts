import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { PrismaModule } from '@librebird/prisma';
import { DkimQueueLoader } from '@librebird/queues';
import { BotModule } from '@librebird/microservices';

@Module({
	imports: [
		PrismaModule,
		forwardRef(() => InfractionsModule),
		DkimQueueLoader,
		BotModule,
	],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
