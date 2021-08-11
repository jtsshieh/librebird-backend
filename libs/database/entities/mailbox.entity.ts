import {
	Collection,
	Entity,
	Index,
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
	readonly username: string;

	@Property()
	readonly domainName: string;

	@Index()
	@Property()
	readonly ownerId: string;

	@Property()
	readonly active = false;

	@ManyToOne()
	readonly owner: Account;

	@ManyToOne()
	readonly domain: Domain;

	@OneToMany(() => Route, (route) => route.address)
	readonly routes = new Collection<Route>(this);
}
