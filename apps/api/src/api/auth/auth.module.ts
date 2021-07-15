/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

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
