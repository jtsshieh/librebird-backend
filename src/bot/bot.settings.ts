import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { BotChannels, BotRoles } from '../config/config.schema';

type ChannelNames = keyof BotChannels;
type RoleNames = keyof BotRoles;

export class BotSettings {
	guild: Guild;

	// @ts-ignore no no
	readonly channels: Record<ChannelNames, TextChannel> = {};

	// @ts-ignore no no
	readonly roles: Record<RoleNames, Role> = {};

	readonly token = this.config.get('bot.token') as string;

	readonly prefix = this.config.get('bot.prefix') as string;

	constructor(private readonly bot: BotService, private readonly config: ConfigService) { }

	async initialize() {
		const guildId = this.config.get('bot.guild') as string;

		this.guild = await this.bot.guilds.fetch(guildId);
		if (!this.guild) throw new Error(`Unable to resolve your bots' guild using the specified ID (${guildId}).`);

		const me = await this.guild.members.fetch(this.bot.user?.id as string);

		const channels = this.config.get('bot.channels') as Record<ChannelNames, string>;
		for (const [channelName, channelId] of Object.entries(channels) as [ChannelNames, string][]) {
			const channel = await this.guild.channels.resolve(channelId);
			if (!channel) throw new Error(`Unable to find your bot's ${channelName} channel using the specified ID (${channelId}).`);
			if (channel.type !== 'text') throw new Error(`Your bot's ${channelName} channel was not a text channel.`);

			this.channels[channelName] = channel as TextChannel;
		}

		const roles = this.config.get('bot.roles') as Record<RoleNames, string>;
		for (const [roleName, roleId] of Object.entries(roles) as [RoleNames, string][]) {
			const role = await this.guild.roles.fetch(roleId);

			if (!role) throw new Error(`Unable to find your bot's ${roleName} role using the specified ID (${roleId}).`);
			if (role.comparePositionTo(me.roles.highest) >= 0) throw new Error(`Your bot's ${roleName} role is higher or equal than the bots' highest role.`);

			this.roles[roleName] = role;
		}
	}
}
