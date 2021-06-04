import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { InfractionsService } from './infractions.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { Permission } from '@prisma/client';
import { CreateInfractionDto } from './dto/create-infraction.dto';

@Controller('infractions')
export class InfractionsController {
	constructor(private infractionsService: InfractionsService) {}

	@Post()
	create(@Body() createInfractionDto: CreateInfractionDto) {
		const { target, mod, type, reason, duration } = createInfractionDto;
		return this.infractionsService.create(target, mod, type, reason, duration);
	}

	@Get(':id')
	@Auth(Permission.ADMINISTRATOR)
	get(@Param('id') id) {
		return this.infractionsService.get(id);
	}

	@Patch(':id')
	@Auth(Permission.ADMINISTRATOR)
	update(@Param('id') id, @Body() updateInfractionDto: UpdateInfractionDto) {
		return this.infractionsService.update(id, updateInfractionDto);
	}

	@Delete(':id')
	@Auth(Permission.ADMINISTRATOR)
	delete(@Param('id') id) {
		return this.infractionsService.delete(id);
	}
}
