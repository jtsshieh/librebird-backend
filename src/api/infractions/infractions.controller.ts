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
	constructor(private readonly infractions: InfractionsService) { }

	@Post('')
	@Auth(Permission.ADMINISTRATOR)
	create(@Body() createInfractionDto: CreateInfractionDto) {
		const { targetId, modId, type, reason, duration } = createInfractionDto;
		return this.infractions.create(targetId, modId, type, reason, duration);
	}

	@Get('')
	@Auth()
	list(@User() user: Account, @Query() body: ListInfractionDto) {
		if (body.target && ![user.username, user.id].includes(body.target)) {
			if (!user.permissions.some((permission) => ([Permission.ADMINISTRATOR, Permission.MANAGE_ACCOUNTS] as string[]).includes(permission))) throw new ForbiddenException('You don\'t have the required permission to view others\' infractions.');
		} else {
			body.target = user.id;
		}

		return this.infractions.list(body);
	}

	@Get(':id')
	@Auth(Permission.ADMINISTRATOR)
	get(@Param('id') id) {
		return this.infractions.get(id);
	}

	@Patch(':id')
	@Auth(Permission.ADMINISTRATOR)
	update(@Param('id') id, @Body() body: UpdateInfractionDto) {
		return this.infractions.update(id, body);
	}

	@Delete(':id')
	@Auth(Permission.ADMINISTRATOR)
	delete(@Param('id') id) {
		return this.infractions.delete(id);
	}
}
