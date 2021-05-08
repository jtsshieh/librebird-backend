import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'eris';

@Injectable()
export class BotService extends Client {
  channels = { actions: <string>(this.config.get('channels.actions')) };
  roles = { user: <string>(this.config.get('roles.user')) };
  guild = <string>(this.config.get('guild'));

  constructor(private config: ConfigService) {
    super(config.get('token'), { restMode: true });
  }
}
