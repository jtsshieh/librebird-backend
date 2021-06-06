import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { BotChannels, BotRoles } from '../config.schema';

type ChannelNames = keyof BotChannels;
type RoleNames = keyof BotRoles;

@Injectable()
export class BotSettings {
	guild: Guild;

	readonly channels: Partial<Record<ChannelNames, TextChannel>> = {};

	readonly roles: Partial<Record<RoleNames, Role>> = {};

	readonly token = this.config.get<string>('bot.token');

	constructor(private readonly config: ConfigService, @Inject(forwardRef(() => BotService)) private readonly bot: BotService) { }

	async initialize() {
		const guildId = this.config.get<string>('bot.guild');
		this.guild = await this.bot.guilds.fetch(this.config.get<string>('bot.guild'));
		if (!this.guild) throw new Error(`Unable to resolve your bot's guild using the specified ID (${guildId}).`);

		const channels = this.config.get<Record<ChannelNames, string>>('bot.channels');
		for (const [channelName, channelId] of Object.entries(channels)) {
			this.channels[channelName] = await this.bot.channels.fetch(channelId) as TextChannel;
			if (!this.channels[channelName]) throw new Error(`Unable to find your bot's ${channelName} channel using the specified ID (${channelId}).`);
		}

		const roles = this.config.get<Record<RoleNames, string>>('bot.roles');
		for (const [roleName, roleId] of Object.entries(roles)) {
			this.roles[roleName] = await this.guild.roles.fetch(roleId);

			if (!this.roles[roleName]) throw new Error(`Unable to find your bot's ${roleName} role using the specified ID (${roleId}).`);
		}
	}
}
