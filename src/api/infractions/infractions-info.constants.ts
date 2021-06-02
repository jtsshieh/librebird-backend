import { InfractionType } from '@prisma/client';

export const InfractionsInfo = {
	[InfractionType.GENERIC]: {
		title: 'Account | Generic Notification',
		color: 0xe9e9e9,
	},

	[InfractionType.LOCK]: {
		title: 'Account Infraction | Lock',
		color: 0xff473c,
	},

	[InfractionType.UNLOCK]: {
		title: 'Account Reclaim | Unlock',
		color: 0xb0ff00,
	},

	[InfractionType.FREEZE]: {
		title: 'Account Infraction | Freeze',
		color: 0xdcf3ff,
	},

	[InfractionType.CREATE]: {
		title: 'Account Creation',
		color: 0x2ecc71,
	},

	[InfractionType.DELETE]: {
		title: 'Account Termination',
		color: 0xff2e31,
	},

	[InfractionType.WARN]: {
		title: 'Account Infraction | Warning',
		color: 0xffd92e,
	},

	[InfractionType.BAN]: {
		title: 'Account Suspension | Ban',
		color: 0xff0000,
	},

	[InfractionType.UNBAN]: {
		title: 'Account Reclaim | Unban',
		color: 0x4425ff,
	},
};
