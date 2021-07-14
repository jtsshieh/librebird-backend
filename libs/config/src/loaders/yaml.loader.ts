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
	const config = yaml.load(configFile) as Record<string, any>;

	logger.debug('Loading config...');
	const transformedConfig = plainToClass(ConfigSchema, config.parsed);

	logger.debug('Validating config...');
	const validationErrors = await validate(transformedConfig);
	if (validationErrors.length) {
		for (const validationError of validationErrors) logger.error(validationError);
		process.exit(1);
	}

	logger.log('Config passed validation.');
	return transformedConfig;
};
