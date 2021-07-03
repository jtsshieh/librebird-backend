import { Body, Controller, Post } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { DomainsService } from './domains.service';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';
import { AddDomainDto } from './dto/add-domain.dto';
import { NotBanned } from '../auth/decorators/not-banned.decorator';

@Controller('domains')
@NotBanned()
export class DomainsController {
	constructor(private domains: DomainsService) { }

	@Post('')
	@Auth()
	addDomain(@User() user: Account, @Body() { domain }: AddDomainDto) {
		return this.domains.addToApprovalQueue(domain, user);
	}
}
