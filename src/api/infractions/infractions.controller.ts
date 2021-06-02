import { Body, Controller, Delete, Get, Param, Patch } from '@nestjs/common';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { InfractionsService } from './infractions.service';
import { Roles } from '../auth/roles.decorator';
import { Permission } from '@prisma/client';

@Controller('infractions')
export class InfractionsController {
	constructor(private infractionsService: InfractionsService) {}

	@Get(':id')
	@Roles(Permission.ADMINISTRATOR)
	get(@Param('id') id) {
		return this.infractionsService.get(id);
	}

	@Patch(':id')
	@Roles(Permission.ADMINISTRATOR)
	update(@Param('id') id, @Body() updateInfractionDto: UpdateInfractionDto) {
		return this.infractionsService.update(id, updateInfractionDto);
	}

	@Delete(':id')
	@Roles(Permission.ADMINISTRATOR)
	delete(@Param('id') id) {
		return this.infractionsService.delete(id);
	}
}
