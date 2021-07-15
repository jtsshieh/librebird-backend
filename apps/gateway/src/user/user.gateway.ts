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

import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway } from '@nestjs/websockets';
import { UserSocketStore } from './user-socket.store';
import { Socket } from 'socket.io';
import { parse } from 'cookie';
import { TokensService } from '@librebird/tokens';

@WebSocketGateway( { namespace: 'user' })
export class UserGateway implements OnGatewayConnection, OnGatewayDisconnect {
	constructor(
		private readonly userSockets: UserSocketStore,
		private readonly tokens: TokensService,
	) { }

	async handleConnection(socket: Socket) {
		if (!socket.handshake.headers.cookie) return socket.disconnect();
		const cookies = parse(socket.handshake.headers.cookie);
		if (!cookies || !cookies.auth) return socket.disconnect();
		let authPayload;
		try {
			authPayload = await this.tokens.decode(cookies.auth);
		} catch {
			return socket.disconnect();
		}

		const user = await this.tokens.validate(authPayload);
		if (!user) return socket.disconnect();

		this.userSockets.add(user.id, socket);
	}

	handleDisconnect(socket: Socket) {
		this.userSockets.remove(socket);
	}
}
