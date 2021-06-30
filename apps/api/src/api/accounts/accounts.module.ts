import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { PrismaModule } from '@librebird/prisma';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DkimQueueModule } from '@librebird/queues';

@Module({
	imports: [
		PrismaModule,
		forwardRef(() => InfractionsModule),
		DkimQueueModule,
		ClientsModule.register([{ name: 'BOT_SERVICE', transport: Transport.TCP }]),
	],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
