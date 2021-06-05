import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BotService } from './bot.service';
import { Guild, Role, TextChannel } from 'discord.js';
import { BotChannels, BotRoles } from '../config.schema';

type ChannelNames = keyof BotChannels;
type RoleNames = keyof BotRoles;

@Injectable()
export class BotConfig implements OnApplicationBootstrap {
	guild: Guild;

	// @ts-ignore - we make sure the type is correct on application bootstrap
	channels: Record<ChannelNames, TextChannel> = {};
	// @ts-ignore - we make sure the type is correct on application bootstrap
	roles: Record<RoleNames, Role> = {};

	constructor(private config: ConfigService, private bot: BotService) { }

	async onApplicationBootstrap() {
		this.guild = this.bot.guilds.resolve(this.config.get<string>('bot.guild'));
		if (!this.guild) throw new Error('A default guild for the bot was specified');

		const channels = this.config.get<Record<ChannelNames, string>>('bot.channels');
		for (const [channelName, channelId] of Object.entries(channels)) {
			this.channels[channelName] = await this.bot.channels.fetch(channelId) as TextChannel;

			if (!this.channels[channelName]) throw new Error(`The channel (${channelId}) for ${channelName} could not be found`);
		}

		const roles = this.config.get<Record<RoleNames, string>>('bot.roles');
		for (const [roleName, roleId] of Object.entries(roles)) {
			this.roles[roleName] = await this.guild.roles.fetch(roleId);

			if (!this.roles[roleName]) throw new Error(`The role (${roleId}) for ${roleName} could not be found`);
		}
	}
}
