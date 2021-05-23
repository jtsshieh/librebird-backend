import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ListsController } from './lists.controller';
import { ListsService } from './lists.service';

@Module({
	providers: [ListsService],
	imports: [PrismaService],
	controllers: [ListsController],
})
export class ListsModule { }
