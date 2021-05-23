import { Body, Controller, Headers, HttpStatus, Post } from '@nestjs/common';
import { ListPostDto } from 'src/dto/list-post.dto';
import { GenericException } from 'src/exceptions/generic.exception';
import { ListsService } from './lists.service';

@Controller('lists')
export class ListsController {
	constructor(private service: ListsService) { }

	@Post('message')
	async post(@Headers('Authorization') token: string, @Body() post: ListPostDto) {
		if (token !== this.service.token) throw new GenericException('Please provide a valid authentication token.', HttpStatus.UNAUTHORIZED);

		await this.service.post(post);
	}
}
