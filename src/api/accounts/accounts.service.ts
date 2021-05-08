import { Account, ActionType } from '.prisma/client';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma';

@Injectable()
export class AccountsService {
  constructor(private db: PrismaService) { }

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

  private generatePIN() {
    return `${Math.floor(Math.random() * (999 - 100)) + 100}-${Math.floor(Math.random() * (99 - 10)) + 10}-${Math.floor(Math.random() * (9999 - 1000)) + 1000}`;
  }
}
