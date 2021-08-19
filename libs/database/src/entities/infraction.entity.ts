import {
	Entity,
	Enum,
	ManyToOne,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { v4 as uuid } from 'uuid';
import { Account } from './account.entity';

@Entity()
export class Infraction {
	@PrimaryKey()
	id: string = uuid();

	@Property()
	active = true;

	@Property()
	issuedAt: Date = new Date();

	@Property()
	reason?: string;

	@Enum()
	action: Action;

	@Property()
	expiresAt?: Date;

	@ManyToOne(() => Account)
	target: Account;

	@ManyToOne(() => Account)
	mod: Account;
}

export enum Action {
	Generic,
	Create,
	Delete,
	Warn,
	Lock,
	Freeze,
	Unlock,
	Suspend,
	Unsuspend,
}
