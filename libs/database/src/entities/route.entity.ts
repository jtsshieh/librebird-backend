import {
	Entity,
	ManyToOne,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { Domain } from './domain.entity';
import { Mailbox } from './mailbox.entity';

@Entity()
export class Route {
	@PrimaryKey()
	readonly address: string;

	@Property()
	readonly destination: string;

	@Property()
	readonly active: boolean = true;

	@ManyToOne(() => Domain)
	readonly domain: Domain;

	@ManyToOne(() => Mailbox)
	readonly mailbox: Mailbox;
}
