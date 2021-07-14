import { Controller, Get, Inject } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { User } from '../auth/decorators/user.decorator';
import { Account } from '@prisma/client';
import { ClientProxy } from '@nestjs/microservices';
import { BotToken } from '@librebird/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('accounts')
export class AccountsController {
	constructor(@Inject(BotToken) private readonly bot: ClientProxy) { }

	@Get('self')
	@Auth()
	async self(@User() account: Account) {
		const user = await firstValueFrom(this.bot.send({ route: 'user', action: 'fetch' }, account.discordId));
		return {
			id: account.id,
			createdAt: account.createdAt,
			locked: account.locked,
			discord: user,
		};
	}
}
