import { Account as AccountModel, Mailbox as MailboxModel, Domain as DomainModel, Permission } from '@prisma/client';
import { Ability, AbilityBuilder, AbilityClass, InferSubjects } from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { Action } from './casl.enum';

export interface Account extends AccountModel {
  kind: 'account';
}

export interface Mailbox extends MailboxModel {
  kind: 'mailbox';
}

export interface Domain extends DomainModel {
  kind: 'domain';
}

export interface Administrator {
  kind: 'administrator';
}

type Subjects = InferSubjects<Account | Mailbox | Domain | Administrator | 'all'>;

export type AppAbility = Ability<[Action, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForAccount(account: AccountModel) {
    const { can, build } = new AbilityBuilder<Ability<[Action, Subjects]>>(Ability as AbilityClass<AppAbility>);

    if (account.permissions.includes(Permission.ADMINISTRATOR)) {
      can(Action.Permit, 'administrator');
      can(Action.Manage, 'all');
      can(Action.Deactivate, 'account');
    } else {
      if (account.permissions.includes(Permission.MANAGE_ACCOUNTS)) can(Action.Manage, 'account');
      if (account.permissions.includes(Permission.MANAGE_MAILBOXES)) can(Action.Manage, 'mailbox');
      if (account.permissions.includes(Permission.MANAGE_DOMAINS)) can(Action.Manage, 'domain');
    }

    return build();
  }
}
