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

export class Channels {
	@IsNumberString({}, { message: 'Your actions log channel ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an action logs channel ID.' })
	actions: string;

	@IsNumberString({}, { message: 'Your error logs channel ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an error logs channel ID.' })
	errors: string;
}

export class Roles {
	@IsNumberString({}, { message: 'Your users role must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify a users role ID.' })
	user: string;
}

export class OAuth {
	@IsString({ message: 'Your OAuth2 client secret must be a string.' })
	@IsNotEmpty({ message: 'Please specify a OAuth2 client secret.' })
	clientSecret: string;

	@IsNumberString({}, { message: 'Your OAuth2 client ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an OAuth2 client ID.' })
	clientId: string;

	@IsString({ message: 'Please specify an OAuth2 redirect URI.' })
	redirectUri: string;
}

export class Emoji {
	@IsString({ message: 'Please specify a check emoji.' })
	check: string;

	@IsString({ message: 'Please specify a cross emoji.' })
	cross: string;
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
	@IsFQDN({}, { message: 'Please ensure that your Redis host is a fully-qualified domain name (FQDN).' })
	host: string;

	@IsInt({ message: 'Please ensure that your Redis port is a number.' })
	@IsOptional()
	port: number;

	@IsString({ message: 'Please specify a Redis password.' })
	password: string;
}

export class Web {
	@IsString({ message: 'Please ensure your JWT secret is a string.' })
	@IsNotEmpty({ message: 'Please specify a JWT secret.' })
	jwtSecret: string;
}

export class ConfigSchema {
	@ValidateNested()
	@IsDefined()
	@Type(() => OAuth)
	oauth: OAuth;

	@ValidateNested()
	@IsDefined()
	@Type(() => BotSettings)
	bot: BotSettings;

	@ValidateNested()
	@IsDefined()
	@Type(() => Redis)
	redis: Redis;

	@ValidateNested()
	@IsDefined()
	@Type(() => Web)
	web: Web;
}
