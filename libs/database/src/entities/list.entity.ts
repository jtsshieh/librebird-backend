import {
	Entity,
	Index,
	ManyToOne,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { Domain } from './domain.entity';
import { Account } from './account.entity';

@Entity()
export class List {
	@PrimaryKey()
	readonly address: string;

	@Index()
	@Property()
	readonly ownerId: string;

	@Property()
	readonly domainName: string;

	@Property()
	readonly members: string[] = [];

	@ManyToOne()
	readonly domain: Domain;

	@ManyToOne()
	readonly owner: Account;
}
