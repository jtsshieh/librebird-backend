import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator';

export const IS_SNOWFLAKE = 'isSnowflake';

export function isSnowflake(value: string) {
	const snowflake = BigInt(value);
	return snowflake >= 0 && snowflake <= 18446744073709551615n;
}

export function IsSnowflake(validationOptions?: ValidationOptions) {
	return ValidateBy(
		{
			name: IS_SNOWFLAKE,
			validator: {
				validate: (value) => isSnowflake(value),
				defaultMessage: buildMessage((eachPrefix) => `${eachPrefix}$property must be a snowflake`, validationOptions),
			},
		},
		validationOptions,
	);
}
