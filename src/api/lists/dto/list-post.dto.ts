import { IsEmail } from 'class-validator';

export class ListPostDto {
	@IsEmail(undefined, { message: 'Please ensure that the sender is an email address.' })
	sender: string;

	@IsEmail(undefined, { message: 'Please ensure that the mailing list is a valid email address.' })
	list: string;

	text?: string;

	htmlBody?: string;

	messageId: string;
}
