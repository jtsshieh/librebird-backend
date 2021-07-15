/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { UserSocketStore } from './user-socket.store';
import { Infraction } from '@librebird/microservices/bot';

@Controller()
export class UserController {
	constructor(private readonly sockets: UserSocketStore) { }

	@EventPattern({ route: 'infraction', event: 'issuing' })
	issueInfraction(@Payload() payload: Infraction.Create) {
		const socket = this.sockets.get(payload.target.id);

		console.log(this.sockets);
		if (!socket) return;


		socket.emit('infraction', payload);
	}
}
