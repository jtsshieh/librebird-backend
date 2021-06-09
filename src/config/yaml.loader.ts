import { readFile } from 'fs/promises';
import { join } from 'path';
import yaml from 'js-yaml';
import { plainToClass } from 'class-transformer';
import { ConfigSchema } from './config.schema';
import { validate } from 'class-validator';

export const yamlLoader = async () => {
	const configFile = await readFile(join(process.cwd(), './config.yaml'), { encoding: 'utf8' });
	const config = yaml.load(configFile);
	const configClass = plainToClass(ConfigSchema, config);
	const validationErrors = await validate(configClass);
	if (validationErrors.length) throw new Error(`Configuration did not pass schematic validation. ${validationErrors}`);

	return configClass;
};
