import { Account, Permission, Security } from '@prisma/client';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Message } from 'discord.js';
import { BotService } from '../bot/bot.service';

@Injectable()
export abstract class Command implements OnModuleInit {
	name: string;

	aliases?: string[];

	description: string;

	privilege?: Privilege;

	enabled: boolean;

	subcommands?: Command[];

	constructor(public readonly client: BotService) { }

	static validatePrivileges(account: Account & { security: Security | null } | null, privilege: Privilege) {
		if (!account || !account.security?.suspended) return false;

		switch (privilege) {
			case Privilege.Administrator:
				return account.permissions.includes(Permission.ADMINISTRATOR);

			case Privilege.Moderator:
				return account.permissions.some((permission) => Object.keys(Permission).includes(permission));

			default:
				return true;
		}
	}

	onModuleInit() {
		this.client.commands.set(this.name, this);
		if (this.aliases?.length) for (const alias of this.aliases) this.client.commands.set(alias, this);

		this.client.logger.debug(`Loaded ${this.name} command`);
	}

	abstract execute(message: Message, args?: string[]): unknown;
}

export enum Privilege {
	User,
	Moderator,
	Administrator,
}
