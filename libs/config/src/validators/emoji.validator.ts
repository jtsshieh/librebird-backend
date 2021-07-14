import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator';

const emojiRegex = /<a?:\w+:\d+>/;

export const IS_EMOJI = 'isEmoji';

export function isEmoji(emoji: string) {
	return emojiRegex.test(emoji);
}

export function IsEmoji(validationOptions?: ValidationOptions) {
	return ValidateBy(
		{
			name: IS_EMOJI,
			validator: {
				validate: (value) => isEmoji(value),
				defaultMessage: buildMessage((eachPrefix) => `${eachPrefix}$property must be a valid emoji`, validationOptions),
			},
		},
		validationOptions,
	);
}
