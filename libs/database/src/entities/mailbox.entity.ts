import {
	Collection,
	Entity,
	ManyToOne,
	OneToMany,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { Account } from './account.entity';
import { Route } from './route.entity';
import { Domain } from './domain.entity';

@Entity()
export class Mailbox {
	@PrimaryKey()
	username: string;

	@Property()
	active = false;

	@ManyToOne(() => Account)
	owner: Account;

	@ManyToOne(() => Domain)
	domain: Domain;

	@OneToMany(() => Route, (route) => route.mailbox)
	routes = new Collection<Route>(this);
}
