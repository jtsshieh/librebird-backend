import { IsNotEmpty, IsString } from 'class-validator';
import { IsSnowflake } from '../validators/snowflake.validator';

export class WebhookSchema {
	@IsSnowflake({ message: 'The webhook ID must be a snowflake.' })
	@IsNotEmpty({ message: 'Please specify a webhook ID.' })
	id: string;

	@IsString({ message: 'The webhook token must be a string.' })
	@IsNotEmpty({ message: 'Please specify a webhook token.' })
	token: string;
}
