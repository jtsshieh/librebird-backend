import { Body, Controller, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { ListPostDto } from 'src/api/lists/dto/list-post.dto';
import { ListsService } from './lists.service';

@Controller('lists')
export class ListsController {
	constructor(private readonly service: ListsService) { }

	@Post('message')
	async post(@Headers('Authorization') token: string, @Body() post: ListPostDto) {
		if (token !== this.service.token) throw new UnauthorizedException('Please provide a valid authentication token.');

		await this.service.post(post);
	}
}
