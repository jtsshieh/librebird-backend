import { Permission } from '@prisma/client';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { BotService } from '../../bot/bot.service';

@Injectable()
export class PrismaSeederService implements OnApplicationBootstrap {
	private logger = new Logger(PrismaSeederService.name);

	constructor(private db: PrismaService, private bot: BotService) { }

	async onApplicationBootstrap() {
		this.logger.debug('Seeding database...');
		await this.db.account.upsert({
			create: {
				username: 'SYSTEM',
				discordId: this.bot.user.id,
				pin: '000-00-0000',
				permissions: [Permission.ADMINISTRATOR],
			},
			update: { discordId: this.bot.user.id },
			where: { username: 'SYSTEM' },
		});
	}
}
