import { IsDefined, IsFQDN, IsNotEmpty, IsNumberString, IsString, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class BotChannels {
	@IsNumberString()
	@IsNotEmpty()
	actions: string;

	@IsNumberString()
	@IsNotEmpty()
	errors: string;
}

export class BotRoles {
	@IsNumberString()
	@IsNotEmpty()
	user: string;
}

export class OAuthSettings {
	@IsString()
	clientSecret: string;

	@IsNumberString()
	clientID: string;

	@IsString()
	redirectURI: string;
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

export class ConfigSchema {
	@ValidateNested()
	@IsDefined()
	@Type(() => OAuthSettings)
	oauth: OAuthSettings;

	@ValidateNested()
	@IsDefined()
	@Type(() => BotSettings)
	bot: BotSettings;

	@IsString()
	jwtSecret: string;

	@IsFQDN()
	hastebinServer: string;

	@IsFQDN({}, { each: true })
	mxHosts: string[];
}
