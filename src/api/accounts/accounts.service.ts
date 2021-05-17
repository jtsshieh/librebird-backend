import { HttpStatus, Injectable } from '@nestjs/common';
import { Exception } from 'src/exception';
import { PrismaService } from '../../prisma/prisma.service';
import { BotService } from '../../bot/bot.service';
import { Permission, InfractionType } from '@prisma/client';
import { EmbedOptions } from 'eris';
import ms from 'ms';

@Injectable()
export class AccountsService {
  constructor(private db: PrismaService, private bot: BotService) { }

  async create(username: string, discordId: string, email: string) {
    if (await this.db.account.findFirst({ where: { OR: [{ discordId, banned: true }, { email, banned: true }] } })) throw new Exception('You are banned from using the service.', HttpStatus.FORBIDDEN);
    if (await this.db.account.findFirst({ where: { discordId, active: true } })) throw new Exception('An account linked to your Discord ID already exists.', HttpStatus.FORBIDDEN);
    if (await this.db.account.findFirst({ where: { email, active: true } })) throw new Exception('An account with this email address already exists.', HttpStatus.FORBIDDEN);

    const account = await this.db.account.upsert({
      create: {
        discordId,
        email,
        pin: this.generatePIN(),
        createdAt: new Date(),
        username,
      },
      update: { active: true, pin: this.generatePIN() },
      where: { discordId },
    });

    await this.moderate({
      account: account.id,
      mod: 'SYSTEM',
      type: InfractionType.CREATE,
    });

    return account;
  }

  async lock(account: string, mod: string, reason: string, duration?: number) {
    const infraction = await this.moderate({
      account,
      mod,
      type: InfractionType.LOCK,
      reason,
      duration,
    });

    await this.db.account.update({ where: { id: account }, data: { locked: true } });
    await this.db.mailbox.updateMany({ where: { ownerId: account }, data: { active: false } });
    await this.db.domain.updateMany({ where: { ownerId: account }, data: { active: false } });

    return infraction;
  }

  async moderate(payload: {
    account: string;
    mod: string;
    type: InfractionType;
    reason?: string;
    duration?: number;
  }) {
    const account = await this.db.account.findFirst({ where: { id: payload.account } });
    if (!account) throw new Exception('The specified account was not found.', HttpStatus.NOT_FOUND);
    if (account.permissions.includes(Permission.ADMINISTRATOR) || account.username === 'SYSTEM') throw new Exception('You cannot issue infractions to root/administrator accounts.', HttpStatus.FORBIDDEN);

    switch (payload.type) {
      case InfractionType.LOCK:
        if (account.locked) throw new Exception('This account is already locked.', HttpStatus.FORBIDDEN);
        break;

      case InfractionType.UNLOCK:
        if (!account.locked) throw new Exception('This account is not locked.', HttpStatus.FORBIDDEN);
        break;

      case InfractionType.BAN:
        if (account.banned) throw new Exception('This account is already banned.', HttpStatus.FORBIDDEN);
        break;

      case InfractionType.UNBAN:
        if (!account.banned) throw new Exception('This account is not banned.', HttpStatus.FORBIDDEN);
        break;
    }

    const infraction = await this.db.infraction.create({
      data: {
        targetId: payload.account,
        modId: payload.mod,
        type: payload.type,
        expiryDate: payload.duration && new Date(Date.now() + payload.duration),
        reason: payload.reason,
      },
      include: { mod: true },
    });

    const { title, colour } = this.parseType(payload.type);
    const embed: EmbedOptions = {
      title,
      color: colour,
      timestamp: new Date(),
      fields: [
        {
          name: 'Account',
          value: `${account.username} (<@!${account.discordId}>)`,
          inline: true,
        },
        {
          name: 'Moderator',
          value: `${infraction.mod.username} (<@!${infraction.mod.discordId}>)`,
          inline: true,
        },
      ],
      footer: { text: infraction.id },
    };
    if (payload.duration || payload.reason) embed.fields.push({ name: '\u200B', value: '\u200B' });
    if (payload.duration) embed.fields.push({ name: 'Duration', value: `${ms(payload.duration, { long: true })} (expires at ${new Date(Date.now() + payload.duration).toUTCString()})`, inline: true });
    if (payload.reason) embed.fields.push({ name: 'Reason', value: payload.reason, inline: true });

    await this.bot.createMessage(this.bot.channels.actions, { embed });
    await this.bot.createDMMessage(account.discordId, { embed }).catch();

    return { id: infraction.id };
  }

  parseType(type: InfractionType) {
    switch (type) {
      case InfractionType.CREATE:
        return { title: 'Account Created', colour: 0x2ecc71 };

      case InfractionType.DELETE:
        return { title: 'Account Deleted', colour: 0xff2e31 };

      case InfractionType.WARN:
        return { title: 'Account Infraction | Warning', colour: 0xffd92e };

      case InfractionType.LOCK:
        return { title: 'Account Infraction | Locked', colour: 0xff3d00 };

      case InfractionType.UNLOCK:
        return { title: 'Account Reclaim | Unlock', colour: 0xb0ff00 };

      case InfractionType.BAN:
        return { title: 'Account Suspension | Ban', colour: 0xff0000 };

      case InfractionType.UNBAN:
        return { title: 'Account Reclaim | Unban', colour: 0x4425ff };

      default: throw new Exception('Invalid infraction type specified.', HttpStatus.BAD_REQUEST);
    }
  }

  private generatePIN() {
    return `${Math.floor(Math.random() * (999 - 100)) + 100}-${Math.floor(Math.random() * (99 - 10)) + 10}-${Math.floor(Math.random() * (9999 - 1000)) + 1000}`;
  }
}
