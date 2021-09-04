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

import {
	Body,
	Controller,
	Delete,
	ForbiddenException,
	Get,
	Param,
	Patch,
	Post,
	Query,
} from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import {
	CreateInfractionDto,
	InfractionsService,
	ListInfractionDto,
	UpdateInfractionDto,
} from '@librebird/feature/infractions';
import { Account, AccountPermission, InfractionRepository } from '@librebird/database';

@Controller('infractions')
export class InfractionsController {
	constructor(private readonly infractions: InfractionsService, private readonly infractionRepository: InfractionRepository) { }

	@Post('')
	@Auth(AccountPermission.Administrator)
	create(@Body() body: CreateInfractionDto) {
		const { targetId, modId, type, reason, duration } = body;
		return this.infractions.create(targetId, modId, type, reason, duration);
	}

	@Get('')
	@Auth()
	list(@User() account: Account, @Query() body: ListInfractionDto) {
		if (body.target && body.target !== account.id) {
			if (!account.hasPermissions([AccountPermission.Accounts])) throw new ForbiddenException('You may not view others\' infractions');
		} else {
			body.target = account.id;
		}
	}

	@Get(':id')
	@Auth(AccountPermission.Administrator)
	get(@Param('id') id: string) {
		return this.infractions.get(id);
	}

	@Patch(':id')
	@Auth(AccountPermission.Administrator)
	update(@Param('id') id: string, @Body() body: UpdateInfractionDto) {
		return this.infractions.update(id, body);
	}

	@Delete(':id')
	@Auth(AccountPermission.Administrator)
	delete(@Param('id') id: string) {
		return this.infractions.delete(id);
	}
}
