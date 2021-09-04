/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { InfractionsService } from '@librebird/feature/infractions';
import { InjectQueue } from '@nestjs/bull';
import { DKIMJob, DkimQueue } from '@librebird/queues';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Account, AccountRepository, AccountState, DomainState, InfractionPenalty } from '@librebird/database';

@Injectable()
export class AccountsService {
	constructor(
		@InjectRepository(Account) private readonly accountRepository: AccountRepository,
		@InjectQueue(DkimQueue) private readonly dkimQueue: Queue<DKIMJob>,
		private readonly infractions: InfractionsService,
	) { }

	find(id: string, active = true) {
		return this.accountRepository.findOne({
			state: active ? AccountState.Active : undefined,
			id,
		});
	}

	async create(name: string, email: string, pin: string, ip: string) {
		let account = await this.accountRepository.findOne({ email });
		if (account) {
			if (account.suspended) throw new ForbiddenException('An account linked to this email address was suspended.');
			if (!account.disabled) throw new ForbiddenException('An account linked to this email address already exists.');

			if (!account.ipAddresses.includes(ip)) account.ipAddresses.push(ip);
			account.pin = pin;
		} else {
			account = new Account(
				name,
				email,
				ip,
				pin,
			);

			this.accountRepository.persist(account);
		}
		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Create);
		return account;
	}

	async lock(id: string, reason: string, duration: number) {
		const account = await this.accountRepository.findOne(id, ['domains.mailboxes']);
		if (!account) throw new BadRequestException('Account not found');
		if (account.locked) throw new BadRequestException('This account is already locked.');
		if (account.frozen) throw new BadRequestException('Unfreeze this account before trying to lock it.');
		if (account.suspended) throw new BadRequestException('Unsuspend this account before trying to lock it.');
		if (account.disabled) throw new BadRequestException('Enable this account before trying to lock it.');

		account.state = AccountState.Locked;
		for (const domain of account.domains) {
			if (domain.state === DomainState.Active) domain.state = DomainState.Locked;
			for (const mailbox of domain.mailboxes) mailbox.disabled = true;
		}

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Lock, reason, duration);
	}

	async unlock(id: string, reason: string) {
		const account = await this.accountRepository.findOne(id, [ 'domains.mailboxes']);
		if (!account) throw new BadRequestException('Account not found');
		if (!account.locked) throw new BadRequestException('This account is not locked.');

		account.state = AccountState.Active;
		for (const domain of account.domains) {
			if (domain.state === DomainState.Locked) domain.state = DomainState.Active;
			for (const mailbox of domain.mailboxes) mailbox.disabled = false;
		}

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Unlock, reason);
	}

	async freeze(id: string, reason: string, duration: number) {
		const account = await this.accountRepository.findOne(id, ['domains.mailboxes', 'domains.routes']);
		if (!account) throw new BadRequestException('Account not found');
		if (account.locked) throw new BadRequestException('Unlock this account before trying to freeze it.');
		if (account.frozen) throw new BadRequestException('This account is already frozen.');
		if (account.suspended) throw new BadRequestException('Unsuspend this account before trying to freeze it.');
		if (account.disabled) throw new BadRequestException('Enable this account before trying to freeze it.');

		account.state = AccountState.Frozen;
		for (const domain of account.domains) {
			if (domain.state === DomainState.Active) domain.state = DomainState.Locked;
			for (const mailbox of domain.mailboxes) mailbox.disabled = true;
			for (const route of domain.routes) route.disabled = true;
		}

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Freeze, reason, duration);
	}

	async unfreeze(id: string, reason: string) {
		const account = await this.accountRepository.findOne(id, ['domains']);
		if (!account) throw new BadRequestException('Account not found');
		if (!account.frozen) throw new BadRequestException('This account is not frozen.');

		account.state = AccountState.Active;
		for (const domain of account.domains) {
			if (domain.state === DomainState.Locked) domain.state = DomainState.Active;
			for (const mailbox of domain.mailboxes) mailbox.disabled = false;
			for (const route of domain.routes) route.disabled = false;
		}

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Unfreeze, reason);
	}

	async suspend(id: string, reason: string, duration: number) {
		const account = await this.accountRepository.findOne(id, ['domains']);

		if (!account) throw new BadRequestException('Account not found');
		if (account.locked) throw new BadRequestException('Unlock this account before trying to suspend it.');
		if (account.frozen) throw new BadRequestException('Unfreeze this account before trying to suspend it.');
		if (account.suspended) throw new BadRequestException('This account is already suspended.');
		if (account.disabled) throw new BadRequestException('Enable this account before trying to suspend it.');

		account.state = AccountState.Suspended;
		account.domains.removeAll();
		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Suspend, reason, duration);
	}

	async unsuspend(id: string, reason: string) {
		const account = await this.accountRepository.findOne(id);
		if (!account) throw new BadRequestException('Account not found');
		if (!account.suspended) throw new BadRequestException('This account is not suspended.');

		account.state = AccountState.Active;

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Unsuspend, reason);
	}

	async disable(id: string, reason: string) {
		const account = await this.accountRepository.findOne(id, ['domains']);

		if (!account) throw new BadRequestException('Account not found');
		if (account.locked) throw new BadRequestException('Unlock this account before trying to disable it.');
		if (account.frozen) throw new BadRequestException('Unfreeze this account before trying to disable it.');
		if (account.suspended) throw new BadRequestException('Unsuspend this account before trying to disable it.');
		if (account.disabled) throw new BadRequestException('This account is already disabled.');

		account.state = AccountState.Disabled;
		account.domains.removeAll();
		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Disable, reason);
	}

	async restore(id: string, reason: string) {
		const account = await this.accountRepository.findOne(id);
		if (!account) throw new BadRequestException('Account not found');
		if (!account.disabled) throw new BadRequestException('This account is not disabled.');

		account.state = AccountState.Active;

		await this.accountRepository.flush();

		await this.infractions.create(account, 'SYSTEM', InfractionPenalty.Restore, reason);
	}
}
