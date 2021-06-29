import { DynamicModule, FactoryProvider, Module, ModuleMetadata, Provider, Type } from '@nestjs/common';
import { PrismaModule } from '@librebird/prisma';
import { PrismaSeederService } from './prisma-seeder.service';

@Module({})
export class PrismaSeederModule {
	static forRoot(botId: string): DynamicModule {
		return {
			module: PrismaModule,
			imports: [PrismaModule],
			providers: [
				PrismaSeederService,
				{
					provide: 'BOT_ID',
					useValue: botId,
				},
			],
		};
	}

	static forRootAsync(options: PrismaSeederModuleOptions): DynamicModule {
		return {
			module: PrismaModule,
			imports: [PrismaModule, ...options.imports ?? []],
			providers: [
				PrismaSeederService,
				{
					provide: 'BOT_ID',
					useFactory: options.useFactory,
					inject: options.inject,
				},
			],
		};
	}
}

interface PrismaSeederModuleOptions {
	useFactory: (
		...args: any[]
	) => string;
	inject: FactoryProvider['inject'];
	imports?: Type[];
}
