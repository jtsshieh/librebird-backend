import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import ms from 'ms';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccountsModule } from '../accounts/accounts.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { DiscordStrategy } from './strategies/discord.strategy';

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
		forwardRef(() => AccountsModule),
		PrismaModule,
		PassportModule,
		JwtModule.registerAsync({
			useFactory: (config: ConfigService) => ({
				secret: config.get('jwtSecret'),
				signOptions: {
					expiresIn: ms('1 week'),
					issuer: 'Librebird Web Trust and Authentication Module',
				},
			}),
			inject: [ConfigService],
		}),
	],
	exports: [AuthService],
})
export class AuthModule { }
