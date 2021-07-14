import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import ms from 'ms.macro';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccountsModule } from '../accounts/accounts.module';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { DiscordStrategy } from './strategies/discord.strategy';
import { BotModule } from '@librebird/microservices';
import { PrismaModule } from '@librebird/prisma';

@Module({
	controllers: [AuthController],
	providers: [
		AuthService,
		JwtStrategy,
		DiscordStrategy,
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
	],
	imports: [
		AccountsModule,
		PassportModule.register({ prompt: 'none' }),
		PrismaModule,
		JwtModule.registerAsync({
			useFactory: (config: ConfigService) => ({
				secret: config.get('jwt.secret'),
				signOptions: {
					expiresIn: ms('1 week'),
					issuer: 'Librebird Web Trust and Authentication Module',
				},
			}),
			inject: [ConfigService],
		}),
		BotModule,
	],
	exports: [AuthService],
})
export class AuthModule { }
