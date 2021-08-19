import {
	BlobType,
	Collection,
	Embeddable,
	Embedded,
	Entity,
	Enum,
	OneToMany,
	PrimaryKey,
	Property,
	Unique,
} from '@mikro-orm/core';
import cuid from 'cuid';
import * as argon2 from 'argon2';
import { UnauthorizedException } from '@nestjs/common';
import { Infraction } from './infraction.entity';
import { Domain } from './domain.entity';
import { List } from './list.entity';
import { Mailbox } from './mailbox.entity';

@Embeddable()
export class Metadata {
	@Property()
	readonly ipAddresses: string[];

	@Property()
	readonly pin: string;

	@Property()
	readonly revokedTokens: string[];

	@Property()
	readonly lastLogin: Date = new Date();

	@Property({ type: BlobType, nullable: true })
	readonly profilePicture?: Buffer;
}

@Entity()
export class Account {
	@PrimaryKey()
	readonly id: string = cuid();

	@Enum()
	readonly state: State;

	@Property()
	readonly name: string;

	@Unique()
	@Property()
	readonly username: string;

	@Unique()
	@Property()
	readonly emailAddress: string;

	@Property()
	readonly password: string;

	@Enum({ items: () => Permission, array: true })
	readonly permissions: Permission[] = [];

	@Embedded({ entity: () => Metadata, object: true })
	readonly metadata: Metadata;

	@OneToMany(() => Infraction, (infraction) => infraction.target)
	readonly infractions = new Collection<Infraction>(this);

	@OneToMany(() => Infraction, (infraction) => infraction.mod)
	readonly moderation = new Collection<Infraction>(this);

	@OneToMany(() => Domain, (domain) => domain.owner)
	readonly domains = new Collection<Domain>(this);

	@OneToMany(() => Mailbox, (mailbox) => mailbox.owner)
	readonly mailboxes = new Collection<Mailbox>(this);

	@OneToMany(() => List, (list) => list.owner)
	readonly lists = new Collection<List>(this);

	get active() {
		return this.state === State.Active;
	}

	hasPermissions(permissions: Permission[]) {
		return this.permissions.some((permission) => permissions.includes(permission));
	}

	async verifyPassword(password: string) {
		const valid = await argon2.verify(this.password, password);
		if (!valid) throw new UnauthorizedException('Password incorrect');
	}
}

export enum State {
	Active,
	Locked,
	Suspended,
	Disabled,
}

export enum Permission {
	Administrator,
	Accounts,
	Domains,
	Mailboxes,
}
