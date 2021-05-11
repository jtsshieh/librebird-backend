import { readFile } from 'fs/promises';
import yaml from 'js-yaml';
import { join } from 'path';

export const config = async () => {
  const file = await readFile(join(__dirname, '../config.yaml'));
  return yaml.load(file.toString()) as Record<string, any>;
};
