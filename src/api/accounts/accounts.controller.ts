import { Controller, Get, Headers } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';

@Controller('accounts')
export class AccountsController {
	constructor(private readonly auth: AuthService, private readonly db: PrismaService, private readonly bot: BotService) { }

	@Get('me')
	async me(@User() account: Account) {
		const discordAccount = await this.bot.resolveUser(account.discordId);

		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			discordAccount: {
				username: discordAccount.username,
				discriminator: discordAccount.discriminator,
				id: discordAccount.id,
				avatarURL: discordAccount.dynamicAvatarURL(null, 4096),
			},
		};
	}
}
