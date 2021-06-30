import { forwardRef, Module } from '@nestjs/common';
import { InfractionsService } from './infractions.service';
import { InfractionsController } from './infractions.controller';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '@librebird/prisma';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
	imports: [
		forwardRef(() => AccountsModule),
		PrismaModule,
		ClientsModule.register([{ name: 'BOT_SERVICE', transport: Transport.TCP }]),
	],
	providers: [InfractionsService],
	controllers: [InfractionsController],
	exports: [InfractionsService],
})
export class InfractionsModule {}
