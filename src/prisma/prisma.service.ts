import { Permission, PrismaClient } from '@prisma/client';
import { Injectable, OnApplicationBootstrap, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { BotService } from 'src/bot/bot.service';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy, OnApplicationBootstrap {
	constructor(private bot: BotService) {
		super({ rejectOnNotFound: false });
	}

	async onModuleInit() {
		await this.$connect();
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}

	async onApplicationBootstrap() {
		await this.account.upsert({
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
