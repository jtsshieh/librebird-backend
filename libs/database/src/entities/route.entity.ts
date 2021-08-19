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
	address: string;

	@Property()
	destination: string;

	@Property()
	active = true;

	@ManyToOne(() => Domain)
	domain: Domain;

	@ManyToOne(() => Mailbox)
	mailbox: Mailbox;
}
