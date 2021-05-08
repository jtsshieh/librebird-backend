import { Account, ActionType, Permission } from '.prisma/client';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../../bot/bot.service';
import { EmbedOptions } from 'eris';

@Injectable()
export class AccountsService {
  constructor(private db: PrismaService, private bot: BotService) { }

  async create(username: string, discordId: string, emailAddress: string) {
    if (await this.db.account.findFirst({ where: { discordId, active: true } })) throw new HttpException('An account linked to your Discord ID already exists.', HttpStatus.FORBIDDEN);
    if (await this.db.account.findFirst({ where: { emailAddress, active: true } })) throw new HttpException({ message: 'An account with this email address already exists.' }, HttpStatus.FORBIDDEN);

    const account: Account = await this.db.account.upsert({
      create: {
        discordId,
        emailAddress,
        pin: this.generatePIN(),
        registeredAt: new Date(),
        username,
      },
      update: { active: true, pin: this.generatePIN() },
      where: { discordId },
    });

    await this.db.accountAction.create({
      data: {
        action: ActionType.CREATE,
        targetId: account.id,
      },
    });

    return account;
  }

  async moderate(accountId: string, actionType: ActionType, issuerId: string, reason?: string) {
    switch (actionType) {
      case ActionType.CREATE: break;
      default:
        if (!await this.db.account.findFirst({ where: { id: accountId, active: false } })) throw new HttpException({ message: 'An active account with this ID was not found.' }, HttpStatus.NOT_FOUND);
        if (await this.db.account.findFirst({ where: { id: accountId, permissions: { has: Permission.ADMINISTRATOR } } })) throw new HttpException({ message: 'You cannot issue actions on administrator accounts.' }, HttpStatus.FORBIDDEN);
        break;
    }

    const action = await this.db.accountAction.create({
      data: {
        id: accountId,
        action: actionType,
        modId: issuerId,
        targetId: accountId,
        reason,
      },
      include: { mod: true, target: true },
    });

    let title: string, description = `${action.id}\n\n_`, colour: number;
    switch (actionType) {
      case ActionType.CREATE:
        title = 'Account Created';
        description = 'Ready to transform and streamline your communication systems with Librebird? We\'re excited to help you along the way! An email containing some helpful information has been sent to your inbox.';
        colour = 0x00aa03;
        break;

      case ActionType.DELETE:
        title = 'Account Terminated';
        description = 'We\'re sad to see you go. Your account has been terminated and your data is in the process of being irrecoverably expunged from our systems. If you have any further questions, concerns, or feedback, please don\'t hesitate to reach out to us.';
        colour = 0xff0000;
        break;

      case ActionType.WARN:
        title = 'Account Warned';
        description = 'Your account has received an official warning, either from the system or one of our Technicians. Please avoid repeating your action to avoid further consequences. If you have any questions, concerns, or are in need of clarification, please don\'t hesitate to contact us.';
        colour = 0xfdff00;
        break;

      case ActionType.LOCK:
        title = 'Account Locked';
        description = 'Your account has been suspended. Please respond to the requested action or instructions provided to have your account unlocked. If you have any further questions, concerns, or queries, please don\'t hesitate to contact us.';
        colour = 0xff4600;
        break;

      case ActionType.UNLOCK:
        title = 'Account Reclaimed';
        description = 'Your account has been unlocked. Please avoid repeating the previous action which resulted in the suspension of your account in the future to prevent more consequences.';
        colour = 0x0097ff;
        break;

      case ActionType.BAN:
        title = 'Account Banned';
        description = 'You have been banned from using our service. If you have any questions, don\'t hesitate to get in contact with us.';
        colour = 0xff0046;
        break;

      case ActionType.UNBAN:
        title = 'Account Unbanned';
        description = 'Your account has been unbanned from using our service. Please avoid repetitive action which may violate our Terms of Service to avoid more suspensions or bans.';
        colour = 0xffa700;
        break;

      default: throw new HttpException({ message: 'Invalid action type specified.' }, HttpStatus.BAD_REQUEST);
    }
    description += '_';

    const embed: EmbedOptions = {
      title,
      color: colour,
      timestamp: new Date(),
      description,
      fields: [
        {
          name: 'Moderator',
          value: `<@!${action.modId}>`,
        },
      ],
    };
    if (reason) embed.fields.push({ name: 'Reason', value: reason });
    await this.bot.createDMMessage(action.target.discordId, { embed }).catch();
    await this.bot.createMessage(this.bot.channels.actions, { embed }).catch();

    return action;
  }

  private generatePIN() {
    return `${Math.floor(Math.random() * (999 - 100)) + 100}-${Math.floor(Math.random() * (99 - 10)) + 10}-${Math.floor(Math.random() * (9999 - 1000)) + 1000}`;
  }
}
