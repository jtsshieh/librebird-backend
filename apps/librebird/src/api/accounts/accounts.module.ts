import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { BotModule } from '../../bot/bot.module';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { DKIMQueue } from '../../queues/dkim/dkim.module';
import { PrismaModule } from '@librebird/prisma';

@Module({
	imports: [PrismaModule, BotModule, forwardRef(() => InfractionsModule), DKIMQueue],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
