import { forwardRef, Module } from '@nestjs/common';
import { InfractionsService } from './infractions.service';
import { InfractionsController } from './infractions.controller';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '@librebird/prisma';
import { BotServiceModule } from '@librebird/bot-service';

@Module({
	imports: [
		forwardRef(() => AccountsModule),
		PrismaModule,
		BotServiceModule,
	],
	providers: [InfractionsService],
	controllers: [InfractionsController],
	exports: [InfractionsService],
})
export class InfractionsModule {}
