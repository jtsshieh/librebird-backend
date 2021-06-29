import { Module } from '@nestjs/common';
import { yamlLoader } from './loaders/yaml.loader';
import { ConfigModule } from '@nestjs/config';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [yamlLoader],
			cache: true,
		}),
	],
})
export class LibrebirdConfigModule {}
