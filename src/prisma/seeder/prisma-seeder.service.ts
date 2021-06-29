import { Permission } from '@prisma/client';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { BotService } from '../../bot/bot.service';

@Injectable()
export class PrismaSeederService implements OnApplicationBootstrap {
	private readonly logger = new Logger(PrismaSeederService.name);

	constructor(private readonly db: PrismaService, private readonly bot: BotService) { }

	async onApplicationBootstrap() {
		this.logger.debug('Seeding database...');
		const bot = this.bot.user!;
		await this.db.account.upsert({
			create: {
				username: 'SYSTEM',
				discordId: bot.id,
				pin: '000-00-0000',
				permissions: [Permission.ADMINISTRATOR],
				email: 'librebird-system',
				ip: '127.0.0.1',
				active: true,
			},
			update: { discordId: bot.id, active: true },
			where: { username: 'SYSTEM' },
		});
		this.logger.debug('Database seeded.');
	}
}
