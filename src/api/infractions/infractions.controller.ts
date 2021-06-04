import {
	Body,
	Controller,
	Delete,
	Get,
	HttpException, HttpStatus,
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

@Controller('infractions')
export class InfractionsController {
	constructor(private infractionsService: InfractionsService) {}

	@Post('')
	@Auth(Permission.ADMINISTRATOR)
	create(@Body() createInfractionDto: CreateInfractionDto) {
		const { target, mod, type, reason, duration } = createInfractionDto;
		return this.infractionsService.create(target, mod, type, reason, duration);
	}

	@Get('')
	@Auth()
	list(@User() user: Account, @Query('account_id') accountId?: string) {
		if (accountId) {
			if (!user.permissions.includes(Permission.ADMINISTRATOR)) throw new HttpException('You need to be an administrator to view other people\'s infractions', HttpStatus.UNAUTHORIZED);
			return this.infractionsService.list(accountId);
		}
		return this.infractionsService.list(user.id);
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
