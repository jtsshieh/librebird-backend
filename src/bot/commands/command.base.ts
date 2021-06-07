import { BotService } from '../bot.service';

export abstract class Command {
	name: string;

	aliases?: string[];

	description: string;

	permission = Permission.Public;

	enabled: boolean;

	subcommands?: Command[];

	constructor(public client: BotService) { }

	abstract execute();
}

export enum Permission {
	Public,
	User,
	Moderator,
	Administrator,
}
