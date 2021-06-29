import { IsNotEmpty, IsNumberString, IsString } from 'class-validator';

export class ExceptionsSchema {
	@IsNumberString({}, { message: 'Your exceptions webhook ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify an exceptions webhook ID.' })
	id: string;

	@IsString({ message: 'Your exceptions webhook token must be a string.' })
	@IsNotEmpty({ message: 'Please specify a webhook token.' })
	token: string;
}
