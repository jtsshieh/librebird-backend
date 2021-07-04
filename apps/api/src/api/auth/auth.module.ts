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
import { BotServiceModule } from '@librebird/bot-service';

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
		PassportModule,
		JwtModule.registerAsync({
			useFactory: (config: ConfigService) => ({
				secret: config.get('web.jwtSecret'),
				signOptions: {
					expiresIn: ms('1 week'),
					issuer: 'Librebird Web Trust and Authentication Module',
				},
			}),
			inject: [ConfigService],
		}),
		BotServiceModule,
	],
	exports: [AuthService],
})
export class AuthModule { }
