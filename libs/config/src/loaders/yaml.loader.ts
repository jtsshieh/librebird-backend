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

import { Logger } from '@nestjs/common';
import { join } from 'path';
import yaml from 'js-yaml';
import { ConfigSchema } from '../schemas/config.schema';
import { readFile } from 'fs/promises';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

const logger = new Logger('YamlLoader');


export const yamlLoader = async () => {
	const path = join(process.cwd(), './config.yaml');

	logger.debug(`Reading config located at ${path}...`);
	const configFile = await readFile(path, 'utf8');

	logger.debug('Parsing config...');
	const config = yaml.load(configFile);

	logger.debug('Loading config...');
	const transformedConfig = plainToClass(ConfigSchema, config);

	logger.debug('Validating config...');

	const validationErrors = await validate(transformedConfig);
	if (validationErrors.length) {
		for (const validationError of validationErrors) logger.error(validationError);
		process.exit(1);
	}

	logger.log('Config passed validation.');
	return transformedConfig;
};
