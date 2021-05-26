import { forwardRef, Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { BotModule } from '../../bot/bot.module';
import { AccountsController } from './accounts.controller';
import { AuthModule } from '../auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from '../auth/auth.guard';

@Module({
	imports: [PrismaModule, BotModule, forwardRef(() => AuthModule)],
	providers: [
		AccountsService,
		{
			provide: APP_GUARD,
			useClass: AuthGuard,
		},
	],
	exports: [AccountsService],
	controllers: [AccountsController],
})
export class AccountsModule { }
