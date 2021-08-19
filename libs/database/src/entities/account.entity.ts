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
	ipAddresses: string[];

	@Property()
	pin: string;

	@Property()
	revokedTokens: string[];

	@Property()
	lastLogin: Date = new Date();

	@Property({ type: BlobType, nullable: true })
	profilePicture?: Buffer;
}

@Entity()
export class Account {
	@PrimaryKey()
	id: string = cuid();

	@Enum()
	state: State;

	@Property()
	name: string;

	@Unique()
	@Property()
	username: string;

	@Unique()
	@Property()
	emailAddress: string;

	@Property()
	password: string;

	@Enum({ items: () => Permission, array: true })
	permissions: Permission[] = [];

	@Embedded({ entity: () => Metadata, object: true })
	metadata: Metadata;

	@OneToMany(() => Infraction, (infraction) => infraction.target)
	infractions = new Collection<Infraction>(this);

	@OneToMany(() => Infraction, (infraction) => infraction.mod)
	moderation = new Collection<Infraction>(this);

	@OneToMany(() => Domain, (domain) => domain.owner)
	domains = new Collection<Domain>(this);

	@OneToMany(() => Mailbox, (mailbox) => mailbox.owner)
	mailboxes = new Collection<Mailbox>(this);

	@OneToMany(() => List, (list) => list.owner)
	lists = new Collection<List>(this);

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
