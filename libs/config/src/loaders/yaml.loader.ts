import { readFile } from 'fs/promises';
import { join } from 'path';
import yaml from 'js-yaml';
import { plainToClass } from 'class-transformer';
import { ConfigSchema } from '../schemas/config.schema';
import { validate } from 'class-validator';
import { Logger } from '@nestjs/common';

const logger = new Logger('YamlLoader');

export const yamlLoader = async () => {
	const path = join(process.cwd(), './config.yaml');
	logger.log(`Loading configuration file located at ${path}.`);

	const configFile = await readFile(path, 'utf8');
	const config = yaml.load(configFile);
	const configClass = plainToClass(ConfigSchema, config);
	const validationErrors = await validate(configClass);
	if (validationErrors.length) throw new Error(`Configuration did not pass schematic validation. ${validationErrors}`);
	logger.log('Configuration passed validation.');

	return configClass;
};
