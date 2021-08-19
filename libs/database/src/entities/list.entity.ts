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
	address: string;

	@Property()
	members: string[] = [];

	@ManyToOne(() => Domain)
	domain: Domain;

	@ManyToOne(() => Account)
	owner: Account;
}
