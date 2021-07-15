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

import { Action } from '@prisma/client';

export const Infractions = {
	[Action.GENERIC]: {
		title: 'Cloud Account | Generic',
		color: 0xe9e9e9,
	},
	[Action.WARN]: {
		title: 'Account Infraction | Warning',
		color: 0xffd92e,
	},

	[Action.LOCK]: {
		title: 'Account Infraction | Lock',
		color: 0xff473c,
	},
	[Action.FREEZE]: {
		title: 'Account Infraction | Freeze',
		color: 0xdcf3ff,
	},
	[Action.UNLOCK]: {
		title: 'Account Reclaim | Unlock',
		color: 0xb0ff00,
	},

	[Action.CREATE]: {
		title: 'Cloud Account | Create',
		color: 0x2ecc71,
	},
	[Action.DELETE]: {
		title: 'Cloud Account | Delete',
		color: 0xff2e31,
	},

	[Action.SUSPEND]: {
		title: 'Account Infraction | Suspension',
		color: 0xff0000,
	},
	[Action.UNSUSPEND]: {
		title: 'Account Reclaim | Unsuspension',
		color: 0x4425ff,
	},
};
