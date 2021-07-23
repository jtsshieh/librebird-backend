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

import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

@Injectable()
export class UserSocketStore {
	private readonly sockets = new Map<string, Socket[]>();

	add(id: string, socket: Socket) {
		const sockets = this.sockets.get(id);

		if (!sockets) this.sockets.set(id, [socket]);
		else sockets.push(socket);
	}

	emit(id: string, event: string, payload: any) {
		const sockets = this.sockets.get(id);
		if (!sockets) return;

		sockets.forEach((socket) => socket.emit(event, payload));
	}

	remove(target: Socket) {
		for (const [id, sockets] of this.sockets.entries()) {
			const newSockets = sockets.filter((socket) => socket !== target);
			if (!newSockets.length) this.sockets.delete(id);
			else this.sockets.set(id, newSockets);
		}
	}
}
