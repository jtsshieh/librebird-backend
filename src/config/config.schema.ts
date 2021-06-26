import {
	IsDefined,
	IsFQDN,
	IsInt,
	IsNotEmpty,
	IsNumberString,
	IsOptional,
	IsString,
	MaxLength,
	ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BotChannels {
	@IsNumberString({}, { message: 'Your actions log channel ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an action logs channel ID.' })
	actions: string;

	@IsNumberString({}, { message: 'Your error logs channel ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an error logs channel ID.' })
	errors: string;
}

export class BotRoles {
	@IsNumberString({}, { message: 'Your users role must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify a users role ID.' })
	user: string;
}

export class OAuthSettings {
	@IsString({ message: 'Your OAuth2 client secret must be a string.' })
	@IsNotEmpty({ message: 'Please specify a OAuth2 client secret.' })
	clientSecret: string;

	@IsNumberString({}, { message: 'Your OAuth2 client ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an OAuth2 client ID.' })
	clientId: string;

	@IsString({ message: 'Please specify an OAuth2 redirect URI.' })
	redirectUri: string;
}

export class BotSettings {
	@IsString()
	token: string;

	@IsString()
	@MaxLength(3)
	prefix: string;

	@IsNumberString()
	guild: string;

	@ValidateNested()
	@IsDefined()
	@Type(() => BotChannels)
	channels: BotChannels;

	@ValidateNested()
	@IsDefined()
	@Type(() => BotRoles)
	roles: BotRoles;
}

export class RedisSettings {
	@IsFQDN({}, { message: 'Please ensure that your Redis host is a fully-qualified domain name (FQDN).' })
	host: string;

	@IsInt({ message: 'Please ensure that your Redis port is a number.' })
	@IsOptional()
	port: number;

	@IsString({ message: 'Please specify a Redis password.' })
	password: string;
}

export class ConfigSchema {
	@ValidateNested()
	@IsDefined()
	@Type(() => OAuthSettings)
	oauth: OAuthSettings;

	@ValidateNested()
	@IsDefined()
	@Type(() => BotSettings)
	bot: BotSettings;

	@ValidateNested()
	@IsDefined()
	@Type(() => RedisSettings)
	redis: RedisSettings;

	@IsString({ message: 'Please ensure your JWT secret is a string.' })
	@IsNotEmpty({ message: 'Please specify a JWT secret.' })
	jwtSecret: string;

	@IsFQDN({}, { each: true, message: 'Please ensure your MX hosts are fully-qualified domain names (FQDNs).' })
	@IsNotEmpty({ message: 'Please specify valid MX hosts.' })
	mxHosts: string[];
}
