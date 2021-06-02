import { Controller, Get, Headers } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { AuthService } from '../auth/auth.service';
import { Roles } from '../auth/roles.decorator';

@Controller('accounts')
export class AccountsController {
	constructor(private readonly auth: AuthService, private readonly bot: BotService) { }

	@Get('self')
	@Roles()
	async self(@Headers('Authorization') jwt: string) {
		const account = await this.auth.verify(jwt);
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
