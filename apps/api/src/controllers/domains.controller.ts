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
	NotFoundException,
	Param,
	Patch,
	Post,
	Query,
} from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Util } from '@librebird/util';
import { AddDomainDto, DomainsService, GetAllDomainsDto, UpdateDomainDto } from '@librebird/feature/domains';
import { Account, AccountPermission, DomainRepository } from '@librebird/database';

@Controller('domains')
export class DomainsController {
	constructor(private readonly domains: DomainsService, private readonly domainRepository: DomainRepository) { }

	@Post('')
	@Auth()
	add(@User() account: Account, @Body() { domain }: AddDomainDto) {
		return this.domains.addToApprovalQueue(domain, account);
	}

	@Get('')
	@Auth()
	getAll(@User() account: Account, @Query() options: GetAllDomainsDto) {
		if (options.owner && options.owner !== account.id) {
			if (!Util.hasPermissions(account, [AccountPermission.Domains])) throw new ForbiddenException('You don\'t have the required permission to view others\' domains.');
		} else {
			options.owner = account.id;
		}

		return this.domains.findAll(options);
	}

	@Get(':domain')
	@Auth()
	async get(@User() account: Account, @Param('domain') name: string) {
		const domain = await this.domainRepository.findByName(name);

		if (!domain) throw new NotFoundException(`The domain ${name} was not found`);
		if (domain.owner.id !== account.id && !account.hasPermissions([AccountPermission.Domains])) throw new ForbiddenException(`You may not manage ${name}`);

		return domain;
	}

	@Patch(':domain')
	@Auth()
	async update(@User() user: Account, @Param('domain') domainName: string, @Body() options: UpdateDomainDto) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id && !Util.hasPermissions(user, [AccountPermission.Domains])) throw new ForbiddenException('You are not permitted to manage this domain.');

		return this.domains.updateOwner(domainName, options.ownerId);
	}

	@Post(':domain/lock')
	@Auth(AccountPermission.Domains)
	lock(@Param('domain') domainName: string) {
		return this.domains.lock(domainName);
	}

	@Post(':domain/unlock')
	@Auth(AccountPermission.Domains)
	unlock(@Param('domain') domainName: string) {
		return this.domains.unlock(domainName);
	}

	@Delete(':domain')
	@Auth()
	async delete(@User() user: Account, @Param('domain') domainName: string) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id && !Util.hasPermissions(user, [AccountPermission.Domains])) throw new ForbiddenException('You are not permitted to remove this domain.');

		return this.domains.delete(domainName);
	}
}
