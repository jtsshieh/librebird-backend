import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../../bot/bot.module';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { DKIMQueue } from '../../queues/dkim/dkim.module';

@Module({
	imports: [forwardRef(() => PrismaModule), BotModule, forwardRef(() => InfractionsModule), DKIMQueue],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
