import { readFile } from 'fs/promises';
import yaml from 'yaml';
import path from 'path';

export default async () => {
  const config = await readFile(path.join(__dirname, '../config.yaml'));
  return yaml.parse(config.toString()) as Record<string, any>;
};
