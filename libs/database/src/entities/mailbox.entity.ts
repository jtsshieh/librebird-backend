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
	readonly username: string;

	@Property()
	readonly active: boolean = false;

	@ManyToOne(() => Account)
	readonly owner: Account;

	@ManyToOne(() => Domain)
	readonly domain: Domain;

	@OneToMany(() => Route, (route) => route.mailbox)
	readonly routes = new Collection<Route>(this);
}
