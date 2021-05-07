import { readFileSync } from 'fs';
import yaml from 'js-yaml';
import { join } from 'path';

export const config = () => {
  const file = readFileSync(join(__dirname, '../config.yaml'));
  return yaml.load(file.toString()) as Record<string, any>;
};
