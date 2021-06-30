import { Permission } from '@prisma/client';
import { Inject, Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaSeederService implements OnApplicationBootstrap {
	private readonly logger = new Logger(PrismaSeederService.name);

	constructor(private readonly db: PrismaService, @Inject('BOT_ID') private botId: string) { }

	async onApplicationBootstrap() {
		this.logger.debug('Seeding database...');
		await this.db.account.upsert({
			create: {
				username: 'SYSTEM',
				discordId: this.botId,
				pin: '000-00-0000',
				permissions: [Permission.ADMINISTRATOR],
				email: 'librebird-system',
				ip: '127.0.0.1',
				active: true,
			},
			update: { discordId: this.botId, active: true },
			where: { username: 'SYSTEM' },
		});
		this.logger.debug('Database seeded.');
	}
}
