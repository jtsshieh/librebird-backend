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
	name: string;

	@Index()
	@Enum()
	state: DomainState;

	@ManyToOne(() => Account)
	owner: Account;

	@OneToMany(() => Mailbox, (mailbox) => mailbox.domain)
	mailboxes = new Collection<Mailbox>(this);

	@OneToMany(() => Route, (route) => route.domain)
	routes = new Collection<Route>(this);

	@OneToMany(() => List, (list) => list.domain)
	lists = new Collection<List>(this);
}

enum DomainState {
	Unverified,
	Locked,
	Active,
}
