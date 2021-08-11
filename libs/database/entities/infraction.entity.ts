import {
	Entity,
	Enum,
	Index,
	ManyToOne,
	PrimaryKey,
	Property,
} from '@mikro-orm/core';
import { v4 as uuid } from 'uuid';
import { Account } from './account.entity';

@Entity()
export class Infraction {
	@PrimaryKey()
	readonly id = uuid();

	@Index()
	@Property()
	readonly targetId: string;

	@Index()
	@Property()
	readonly modId: string;

	@Property()
	readonly active = true;

	@Property()
	readonly issuedAt = new Date();

	@Property()
	readonly reason?: string;

	@Enum()
	readonly action: Action;

	@Property()
	readonly expiresAt?: Date;

	@ManyToOne()
	readonly target: Account;

	@ManyToOne()
	readonly mod: Account;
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
