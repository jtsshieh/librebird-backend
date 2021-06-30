import { Controller, Get } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';
import { Client, ClientProxy, Transport } from '@nestjs/microservices';

@Controller('accounts')
export class AccountsController {
	@Client({ transport: Transport.TCP })
	bot: ClientProxy;

	@Get('self')
	@Auth()
	async self(@User() account: Account) {
		const discordAccount = await this.bot.send('fetch_user', account.discordId).toPromise();

		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			discordAccount,
		};
	}
}
