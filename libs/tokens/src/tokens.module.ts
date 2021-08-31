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
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TokensService } from './tokens.service';
import { ConfigSchema, Jwt } from '@librebird/config';
import ms from 'ms.macro';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Account } from '@librebird/database';

@Module({
	imports: [
		MikroOrmModule.forFeature([Account]),
		JwtModule.registerAsync({
			useFactory: async (config: ConfigService<ConfigSchema>) => {
				const {
					publicKey,
					privateKey,
					secret,
					issuer,
				} = config.get('jwt') as Jwt;

				const options: JwtModuleOptions = { signOptions: { issuer, expiresIn: ms('1 week') } };
				if (!issuer && privateKey && publicKey) {
					options.privateKey = await readFile(join(process.cwd(), privateKey), 'utf8');
					options.publicKey = await readFile(join(process.cwd(), publicKey), 'utf8');
				} else {
					options.secret = secret;
				}

				return options;
			},
			inject: [ConfigService],
		}),
	],
	providers: [TokensService],
	exports: [TokensService],
})
export class TokensModule { }
