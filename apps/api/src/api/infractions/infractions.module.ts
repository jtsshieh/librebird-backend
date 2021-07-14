import { forwardRef, Module } from '@nestjs/common';
import { InfractionsService } from './infractions.service';
import { InfractionsController } from './infractions.controller';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '@librebird/prisma';
import { BotModule } from '@librebird/microservices';

@Module({
	imports: [
		forwardRef(() => AccountsModule),
		PrismaModule,
		BotModule,
	],
	providers: [InfractionsService],
	controllers: [InfractionsController],
	exports: [InfractionsService],
})
export class InfractionsModule { }
