import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../../bot/bot.module';
import { AccountsController } from './accounts.controller';
import { DKIMModule } from 'src/queues/dkim/dkim.module';
import { InfractionsModule } from '../infractions/infractions.module';
import { AccountResolverService } from './account-resolver.service';

@Module({
	imports: [PrismaModule, BotModule, DKIMModule, forwardRef(() => InfractionsModule)],
	providers: [AccountsService, AccountResolverService],
	exports: [AccountsService, AccountResolverService],
	controllers: [AccountsController],
})
export class AccountsModule { }
