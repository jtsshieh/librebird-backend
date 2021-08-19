import {
	Collection,
	Entity,
	Enum,
	Index,
	ManyToOne,
	OneToMany,
	PrimaryKey,
} from '@mikro-orm/core';
import { Account } from './account.entity';
import { Route } from './route.entity';
import { List } from './list.entity';
import { Mailbox } from './mailbox.entity';

@Entity()
export class Domain {
	@PrimaryKey()
	readonly name: string;

	@Index()
	@Enum()
	readonly state: DomainState;

	@ManyToOne(() => Account)
	readonly owner: Account;

	@OneToMany(() => Mailbox, (mailbox) => mailbox.domain)
	readonly mailboxes = new Collection<Mailbox>(this);

	@OneToMany(() => Route, (route) => route.domain)
	readonly routes = new Collection<Route>(this);

	@OneToMany(() => List, (list) => list.domain)
	readonly lists = new Collection<List>(this);
}

enum DomainState {
	Unverified,
	Locked,
	Active,
}
