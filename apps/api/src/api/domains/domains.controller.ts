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
	Controller, Delete,
	ForbiddenException,
	Get,
	NotFoundException,
	Param,
	Patch,
	Post,
	Query,
} from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { DomainsService } from './domains.service';
import { User } from '../auth/decorators/user.decorator';
import { Account, Permission } from '@prisma/client';
import { AddDomainDto } from './dto/add-domain.dto';
import { GetAllDomainsDto } from './dto/get-all-domains.dto';
import { UpdateDomainDto } from './dto/update-domain.dto';
import { Util } from '@librebird/util';

@Controller('domains')
export class DomainsController {
	constructor(private domains: DomainsService) { }

	@Post('')
	@Auth()
	add(@User() user: Account, @Body() { domain }: AddDomainDto) {
		return this.domains.addToApprovalQueue(domain, user);
	}

	@Get('')
	@Auth()
	getAll(@User() user: Account, @Query() options: GetAllDomainsDto) {
		if (options.owner && ![user.username, user.id].includes(options.owner)) {
			if (!Util.hasPermissions(user, [Permission.MANAGE_DOMAINS])) throw new ForbiddenException('You don\'t have the required permission to view others\' domains.');
		} else {
			options.owner = user.id;
		}

		return this.domains.getAll(options);
	}

	@Get(':domain')
	@Auth()
	async get(@User() user: Account, @Param('domain') domainName: string) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id && !Util.hasPermissions(user, [Permission.MANAGE_DOMAINS])) throw new ForbiddenException('You are not permitted to access this domain.');

		return domain;
	}

	@Patch(':domain')
	@Auth()
	async update(@User() user: Account, @Param('domain') domainName: string, @Body() options: UpdateDomainDto) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id && !Util.hasPermissions(user, [Permission.MANAGE_DOMAINS])) throw new ForbiddenException('You are not permitted to manage this domain.');

		return this.domains.updateOwner(domainName, options.ownerId);
	}

	@Post(':domain/lock')
	@Auth(Permission.MANAGE_DOMAINS)
	lock(@Param('domain') domainName: string) {
		return this.domains.lock(domainName);
	}

	@Post(':domain/unlock')
	@Auth(Permission.MANAGE_DOMAINS)
	unlock(@Param('domain') domainName: string) {
		return this.domains.unlock(domainName);
	}

	@Delete(':domain')
	@Auth()
	async delete(@User() user: Account, @Param('domain') domainName: string) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id && !Util.hasPermissions(user, [Permission.MANAGE_DOMAINS])) throw new ForbiddenException('You are not permitted to remove this domain.');

		return this.domains.delete(domainName);
	}
}
