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

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Account } from '@prisma/client';
import { JwtPayload } from './jwt-payload.interface';
import { PrismaService } from '@librebird/prisma';

@Injectable()
export class TokensService {
	constructor( private readonly jwt: JwtService, private db: PrismaService) { }

	async issue(account: Account) {
		const payload: JwtPayload = { sub: account.id };
		return await this.jwt.signAsync(payload);
	}

	async decode(token: string) {
		return await this.jwt.verifyAsync<JwtPayload>(token);
	}

	validate(payload: JwtPayload) {
		return this.db.account.findUnique({ where: { id: payload.sub }, include: { security: true } });
	}
}
