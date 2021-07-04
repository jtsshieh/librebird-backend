import { Controller, Get, Inject } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';
import { ClientProxy } from '@nestjs/microservices';
import { BotService } from '@librebird/bot-service';

@Controller('accounts')
export class AccountsController {
	constructor(@Inject(BotService) private bot: ClientProxy) { }

	@Get('self')
	@Auth()
	async self(@User() account: Account) {
		const user = await this.bot.send('fetch_user', account.discordId).toPromise();
		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			discord: user,
		};
	}
}
