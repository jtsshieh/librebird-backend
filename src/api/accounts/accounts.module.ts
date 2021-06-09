import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../../bot/bot.module';
import { AccountsController } from './accounts.controller';
import { InfractionsModule } from '../infractions/infractions.module';
import { DKIMModule } from '../../queues/dkim/dkim.module';

@Module({
	imports: [PrismaModule, BotModule, DKIMModule, forwardRef(() => InfractionsModule)],
	providers: [AccountsService],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
