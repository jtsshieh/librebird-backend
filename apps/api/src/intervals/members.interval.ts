import { Injectable } from '@nestjs/common';
import ms from 'ms.macro';
import { Interval } from './interval.base';
import { Client, ClientProxy, Transport } from '@nestjs/microservices';

@Injectable()
export class MembersInterval extends Interval {
	@Client({ transport: Transport.TCP })
	bot: ClientProxy;

	constructor() {
		super(MembersInterval.name, ms('5m'));
	}

	execute() {
		this.bot.emit({ route: 'roles', action: 'check' }, null);
	}
}
