import { Controller, Get } from '@nestjs/common';
import { BotService } from '../../bot/bot.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';

@Controller('accounts')
export class AccountsController {
	constructor(private readonly bot: BotService) { }

	@Get('self')
	@Auth()
	async self(@User() account: Account) {
		const discordAccount = await this.bot.users.fetch(account.discordId);

		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			discordAccount: {
				username: discordAccount.username,
				discriminator: discordAccount.discriminator,
				id: discordAccount.id,
				avatarURL: discordAccount.avatarURL({ size: 4096 }),
			},
		};
	}
}
