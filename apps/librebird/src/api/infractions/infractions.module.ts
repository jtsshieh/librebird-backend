import { forwardRef, Module } from '@nestjs/common';
import { InfractionsService } from './infractions.service';
import { InfractionsController } from './infractions.controller';
import { AccountsModule } from '../accounts/accounts.module';
import { BotModule } from '../../bot/bot.module';
import { PrismaModule } from '@librebird/prisma';

@Module({
	imports: [forwardRef(() => AccountsModule), PrismaModule, BotModule],
	providers: [InfractionsService],
	controllers: [InfractionsController],
	exports: [InfractionsService],
})
export class InfractionsModule {}
