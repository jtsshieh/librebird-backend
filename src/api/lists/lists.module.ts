import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ListsController } from './lists.controller';
import { ListsService } from './lists.service';

@Module({
	providers: [ListsService],
	imports: [PrismaModule],
	controllers: [ListsController],
})
export class ListsModule { }
