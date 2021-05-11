import { User } from 'eris';
import { BotService } from './bot.service';

export class Util {
  constructor(private bot: BotService) { }

  async resolveUser(id: string) {
    let user: User;
    if (this.bot.users.has(id)) user = this.bot.users.get(id);
    if (!user) user = await this.bot.getRESTUser(id).catch();
    return user;
  }
}
