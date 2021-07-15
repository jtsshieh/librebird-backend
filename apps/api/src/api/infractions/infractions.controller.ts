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
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { InfractionsService } from './infractions.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { Account, Permission } from '@prisma/client';
import { CreateInfractionDto } from './dto/create-infraction.dto';
import { User } from '../auth/decorators/user.decorator';
import { ListInfractionDto } from './dto/list-infraction.dto';
import { Util } from '@librebird/util';

@Controller('infractions')
export class InfractionsController {
	constructor(private readonly infractions: InfractionsService) { }

	@Post('')
	@Auth(Permission.ADMINISTRATOR)
	create(@Body() body: CreateInfractionDto) {
		const { targetId, modId, type, reason, duration } = body;
		return this.infractions.create(targetId, modId, type, reason, duration);
	}

	@Get('')
	@Auth()
	list(@User() user: Account, @Query() body: ListInfractionDto) {
		if (body.target && ![user.username, user.id].includes(body.target)) {
			if (!Util.hasPermissions(user, [Permission.ADMINISTRATOR, Permission.MANAGE_ACCOUNTS])) throw new ForbiddenException('You don\'t have the required permission to view others\' infractions.');
		} else {
			body.target = user.id;
		}

		return this.infractions.list(body);
	}

	@Get(':id')
	@Auth(Permission.ADMINISTRATOR)
	get(@Param('id') id: string) {
		return this.infractions.get(id);
	}

	@Patch(':id')
	@Auth(Permission.ADMINISTRATOR)
	update(@Param('id') id: string, @Body() body: UpdateInfractionDto) {
		return this.infractions.update(id, body);
	}

	@Delete(':id')
	@Auth(Permission.ADMINISTRATOR)
	delete(@Param('id') id: string) {
		return this.infractions.delete(id);
	}
}
