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
