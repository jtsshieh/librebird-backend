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
