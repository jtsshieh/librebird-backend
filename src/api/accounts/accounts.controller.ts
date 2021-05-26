import { Controller, Get, Headers } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { Roles } from '../auth/roles.decorator';

@Controller('accounts')
export class AccountsController {
	constructor(private readonly auth: AuthService, private readonly db: PrismaService, private readonly bot: BotService) { }

	@Get('me')
	@Roles()
	async me(@Headers('Authorization') jwt: string) {
		const account = await this.auth.verify(jwt);
		const infractions = await this.db.infraction.findMany({ where: { id: account.id } });
		const discordAccount = await this.bot.resolveUser(account.discordId);

		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			infractions,
			discordAccount: {
				username: discordAccount.username,
				discriminator: discordAccount.discriminator,
				id: discordAccount.id,
				avatarURL: discordAccount.dynamicAvatarURL(null, 4096),
			},
		};
	}
}
