import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { BotChannels, BotRoles } from '../config/config.schema';

type ChannelNames = keyof BotChannels;
type RoleNames = keyof BotRoles;

export class BotSettings {
	guild: Guild;

	readonly channels: Partial<Record<ChannelNames, TextChannel>> = {};

	readonly roles: Partial<Record<RoleNames, Role>> = {};

	readonly token = this.config.get<string>('bot.token');

	readonly prefix = this.config.get<string>('bot.prefix');

	constructor(private readonly bot: BotService, private readonly config: ConfigService) { }

	async initialize() {
		const guildId = this.config.get<string>('bot.guild');
		this.guild = await this.bot.guilds.fetch(this.config.get<string>('bot.guild'));
		if (!this.guild) throw new Error(`Unable to resolve your bots' guild using the specified ID (${guildId}).`);

		const channels = this.config.get<Record<ChannelNames, string>>('bot.channels');
		for (const [channelName, channelId] of Object.entries(channels)) {
			this.channels[channelName] = await this.bot.channels.fetch(channelId) as TextChannel;
			if (!this.channels[channelName]) throw new Error(`Unable to find your bot's ${channelName} channel using the specified ID (${channelId}).`);
			if (!this.channels[channelName].isText()) throw new Error(`Your bot's ${channelName} channel was not a text channel.`);
		}

		const roles = this.config.get<Record<RoleNames, string>>('bot.roles');
		for (const [roleName, roleId] of Object.entries(roles)) {
			this.roles[roleName] = await this.guild.roles.fetch(roleId);

			if (!this.roles[roleName]) throw new Error(`Unable to find your bot's ${roleName} role using the specified ID (${roleId}).`);
			if (this.roles[roleName].comparePositionTo(this.guild.me.roles.highest) >= 0) throw new Error(`Your bot's ${roleName} role is higher or equal than the bots' highest role.`);
		}
	}
}
