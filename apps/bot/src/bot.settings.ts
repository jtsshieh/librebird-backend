import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { Channels, Roles, Emoji } from '../../../libs/config/src/config/config.schema';

type ChannelNames = keyof Channels;
type RoleNames = keyof Roles;
type EmojiNames = keyof Emoji;

export class BotSettings {
	guild: Guild;

	readonly channels = {} as Record<ChannelNames, TextChannel>;

	readonly roles = {} as Record<RoleNames, Role>;

	readonly token: string;

	readonly prefix: string;

	readonly emoji = {} as Record<EmojiNames, string>;

	constructor(private readonly bot: BotService, readonly config: ConfigService) {
		this.token = config.get('bot.token') as string;
		this.prefix = config.get('bot.prefix') as string;
		for (const emoji in config.get('bot.emoji')) this.emoji[emoji as keyof Emoji] = config.get('bot.emoji')[emoji];
	}

	async initialize() {
		const guildId = this.config.get('bot.guild') as string;

		this.guild = await this.bot.guilds.fetch(guildId);
		if (!this.guild) throw new Error(`Unable to resolve your bots' guild using the specified ID (${guildId}).`);

		const me = await this.guild.members.fetch(this.bot.user?.id as string);

		const channels = this.config.get('bot.channels') as Record<ChannelNames, string>;
		for (const [channelName, channelId] of Object.entries(channels) as [ChannelNames, string][]) {
			const channel = this.guild.channels.resolve(channelId);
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
