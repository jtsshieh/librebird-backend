import { Injectable } from '@nestjs/common';
import { InfractionType } from '@prisma/client';
import ms from 'ms';
import { InfractionsService } from '../api/infractions/infractions.service';
import { PrismaService } from '../prisma/prisma.service';
import { Interval } from './interval.base';

@Injectable()
export class ExpireInterval extends Interval {
	constructor(private readonly db: PrismaService, private readonly infractions: InfractionsService) {
		super(ExpireInterval.name, ms('30s'));
	}

	async execute() {
		const infractions = await this.db.infraction.findMany({
			where: {
				type: { in: [InfractionType.LOCK, InfractionType.FREEZE, InfractionType.BAN] },
				expiryDate: { lt: new Date() },
			},
			include: { target: true, mod: true },
		});

		for (const infraction of infractions) {
			let opposite: typeof InfractionType.UNLOCK | typeof InfractionType.UNBAN;

			switch (true) {
				case ([InfractionType.LOCK, InfractionType.FREEZE] as string[]).includes(infraction.type):
					opposite = InfractionType.UNLOCK;
					break;

				default:
					opposite = InfractionType.UNBAN;
					break;
			}

			await this.infractions.create(
				infraction.target,
				infraction.mod,
				opposite!,
				`Initial infraction issued at ${infraction.issuedAt.toUTCString()} has expired.`,
			);
		}
	}
}
