import {
	Body,
	Controller,
	Delete,
	ForbiddenException,
	Get,
	Param,
	Patch,
	Post,
	Query,
} from '@nestjs/common';
import { UpdateInfractionDto } from './dto/update-infraction.dto';
import { InfractionsService } from './infractions.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { Account, Permission } from '@prisma/client';
import { CreateInfractionDto } from './dto/create-infraction.dto';
import { User } from '../auth/decorators/user.decorator';
import { ListInfractionDto } from './dto/list-infraction.dto';

@Controller('infractions')
export class InfractionsController {
	constructor(private infractionsService: InfractionsService) { }

	@Post('')
	@Auth(Permission.ADMINISTRATOR)
	create(@Body() createInfractionDto: CreateInfractionDto) {
		const { targetId, modId, type, reason, duration } = createInfractionDto;
		return this.infractionsService.create(targetId, modId, type, reason, duration);
	}

	@Get('')
	@Auth()
	list(@User() user: Account, @Query() listInfractionDto: ListInfractionDto) {
		if (listInfractionDto.targetId) {
			if (!user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_ACCOUNTS] as string[]).includes(permission))) throw new ForbiddenException('You don\'t have the required permission to view others\' infractions.');
		} else {
			listInfractionDto.targetId = user.id;
		}

		return this.infractionsService.list(listInfractionDto);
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
