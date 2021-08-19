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
	readonly id: string = uuid();

	@Property()
	readonly active: boolean = true;

	@Property()
	readonly issuedAt: Date = new Date();

	@Property()
	readonly reason?: string;

	@Enum()
	readonly action: Action;

	@Property()
	readonly expiresAt?: Date;

	@ManyToOne(() => Account)
	readonly target: Account;

	@ManyToOne(() => Account)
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
