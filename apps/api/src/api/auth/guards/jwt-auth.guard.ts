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

import { Permission } from '@prisma/client';
import { ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { Util } from '@librebird/util';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	constructor(private readonly reflector: Reflector) {
		super();
	}

	async canActivate(context: ExecutionContext) {
		const roles = this.reflector.get<Permission[]>('roles', context.getHandler());

		if (!roles) return true;
		await super.canActivate(context);

		const request = context.switchToHttp().getRequest<Request>();
		const account = request.user;

		if (!account) throw new UnauthorizedException('You are missing the required authorization for this endpoint');

		if (account.locked) throw new ForbiddenException('Your account is locked');
		if (account.security.suspended) throw new ForbiddenException('Your account is suspended');

		if (!Util.hasPermissions(account, roles)) throw new ForbiddenException('You are missing the required permissions to access this endpoint');

		return true;
	}
}
