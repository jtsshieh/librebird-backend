import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator';
import { access } from 'fs/promises';
import { join } from 'path';

export const IS_PATH = 'isPath';

export async function isPath(path: string) {
	try {
		await access(join(process.cwd(), path));
		return true;
	} catch {
		return false;
	}
}

export function IsPath(validationOptions?: ValidationOptions) {
	return ValidateBy(
		{
			name: IS_PATH,
			validator: {
				validate: (value) => isPath(value),
				defaultMessage: buildMessage((eachPrefix) => `${eachPrefix}$property must be a valid filepath`, validationOptions),
			},
		},
		validationOptions,
	);
}
