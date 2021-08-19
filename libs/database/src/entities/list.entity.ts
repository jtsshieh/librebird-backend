import {
	Entity,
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

	@Property()
	readonly members: string[] = [];

	@ManyToOne(() => Domain)
	readonly domain: Domain;

	@ManyToOne(() => Account)
	readonly owner: Account;
}
