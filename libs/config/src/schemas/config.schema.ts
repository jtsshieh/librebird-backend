/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import {
	IsDefined,
	IsFQDN,
	IsNotEmpty,
	IsOptional,
	IsPort,
	IsString,
	MinLength,
	ValidateIf,
	ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsPath } from '../validators/path.validator';
import { IsEmoji } from '../validators/emoji.validator';
import { IsSnowflake } from '../validators/snowflake.validator';

export class Channels {
	@IsSnowflake({ message: 'The action logs channel ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an action logs channel ID.' })
	actions: string;
}

export class Roles {
	@IsSnowflake({ message: 'The user role ID is must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify a user role ID.' })
	user: string;
}

export class OAuth {
	@IsString({ message: 'The OAuth2 client secret must be a string.' })
	@IsNotEmpty({ message: 'Please specify an OAuth2 client secret.' })
	clientSecret: string;

	@IsSnowflake({ message: 'The OAuth2 client ID is must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an OAuth2 client ID.' })
	clientId: string;

	// @IsUrl({
	// 	require_protocol: true,
	// 	protocols: ['http', 'https'],
	// 	allow_protocol_relative_urls: true,
	// }, { message: 'The OAuth2 redirect URI is not a valid URL.' })
	@IsNotEmpty({ message: 'Please specify an OAuth2 redirect URI.' })
	redirectUri: string;
}

export class Emoji {
	@IsEmoji({ message: 'The tick emoji must be a Discord emoji.' })
	@IsString({ message: 'The tick emoji must be a string.' })
	@IsNotEmpty({ message: 'Please specify a tick emoji.' })
	tick: string;

	@IsEmoji({ message: 'The cross emoji must be a Discord emoji.' })
	@IsString({ message: 'The cross emoji must be a string.' })
	@IsNotEmpty({ message: 'Please specify a cross emoji.' })
	cross: string;
}

export class Bot {
	@IsString({ message: 'The Discord bot token must be a string.' })
	@IsNotEmpty({ message: 'Please specify a Discord bot token.' })
	token: string;

	@IsString({ message: 'The Discord bot prefix must be a string.' })
	@IsNotEmpty({ message: 'Please specify a Discord bot prefix.' })
	prefix: string;

	@IsSnowflake({ message: 'The Discord guild ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify a Discord guild ID.' })
	guild: string;

	@ValidateNested()
	@IsDefined()
	@Type(() => Channels)
	channels: Channels;

	@ValidateNested()
	@IsDefined()
	@Type(() => Roles)
	roles: Roles;

	@ValidateNested()
	@IsDefined()
	@Type(() => Emoji)
	emoji: Emoji;
}

export class Redis {
	@IsFQDN({}, { message: 'The Redis host must be a fully-qualified domain name (FQDN).' })
	@IsNotEmpty({ message: 'Please specify a Redis host.' })
	host: string;

	@IsPort({ message: 'The Redis port is invalid.' })
	@IsOptional()
	port: number;

	@IsString({ message: 'Please specify a Redis password.' })
	@IsOptional()
	password: string;
}

export class Jwt {
	@IsPath({ message: 'Please specify a valid filepath.' })
	@IsString({ message: 'The file path to your public key must be a string.' })
	@ValidateIf((o: Jwt) => !o.secret)
	publicKey: string;

	@IsPath({ message: 'Please specify a valid filepath.' })
	@IsString({ message: 'The file path to your private key must be a string.' })
	@ValidateIf((o: Jwt) => !o.secret)
	privateKey: string;

	@IsString({ message: 'Your JWT secret must be a string.' })
	@MinLength(32, { message: 'For security reasons, your JWT secret must be at least 32 characters long.' })
	@ValidateIf((o: Jwt) => !o.publicKey || !o.privateKey)
	secret: string;
}

export class Server {
	//@IsFQDN({ allow_underscores: true, require_tld: false }, { message: 'Your hostname must be a fully-qualified domain name (FQDN).' })
	hostname: string;
}

export class Frontend {
	url: string;
}

export class ConfigSchema {
	@ValidateNested()
	@IsDefined()
	@Type(() => OAuth)
	oauth: OAuth;

	@ValidateNested()
	@IsDefined()
	@Type(() => Bot)
	bot: Bot;

	@ValidateNested()
	@Type(() => Redis)
	redis: Redis;

	@ValidateNested()
	@IsDefined()
	@Type(() => Jwt)
	jwt: Jwt;

	@ValidateNested()
	@IsDefined()
	@Type(() => Server)
	server: Server;

	@ValidateNested()
	@IsDefined()
	@Type(() => Frontend)
	frontend: Frontend;
}
