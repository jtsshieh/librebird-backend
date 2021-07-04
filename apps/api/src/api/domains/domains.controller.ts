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
import { NotBanned } from '../auth/decorators/not-banned.decorator';
import { GetAllDomainsDto } from './dto/get-all-domains.dto';
import { UpdateDomainDto } from './dto/update-domain.dto';

@Controller('domains')
@NotBanned()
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
			if (!user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS] as string[]).includes(permission))) throw new ForbiddenException('You don\'t have the required permission to view others\' domains.');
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

		if (domain.ownerId !== user.id
			&& !user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS] as string[]).includes(permission))
		) throw new ForbiddenException('You are not permitted to access this domain.');

		return domain;
	}

	@Patch(':domain')
	@Auth()
	async update(@User() user: Account, @Param('domain') domainName: string, @Body() options: UpdateDomainDto) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id
			&& !user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS] as string[]).includes(permission))
		) throw new ForbiddenException('You are not permitted to manage this domain.');

		return this.domains.updateOwner(domainName, options.ownerId);
	}

	@Post(':domain/lock')
	@Auth(Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS)
	lock(@Param('domain') domainName: string) {
		return this.domains.lock(domainName);
	}

	@Post(':domain/unlock')
	@Auth(Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS)
	unlock(@Param('domain') domainName: string) {
		return this.domains.unlock(domainName);
	}

	@Delete(':domain')
	async delete(@User() user: Account, @Param('domain') domainName: string) {
		const domain = await this.domains.getByName(domainName);

		if (!domain) throw new NotFoundException(`The domain ${domainName} was not found`);

		if (domain.ownerId !== user.id
			&& !user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_DOMAINS] as string[]).includes(permission))
		) throw new ForbiddenException('You are not permitted to remove this domain.');

		return this.domains.delete(domainName);
	}
}
