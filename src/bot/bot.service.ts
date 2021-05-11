import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ActivityPartial, Client } from 'eris';
import { Util } from './util';

@Injectable()
export class BotService extends Client implements OnApplicationBootstrap {
  channels = { actions: <string>(this.config.get('channels.actions')) };
  roles = { user: <string>(this.config.get('roles.user')) };
  guild = <string>(this.config.get('guild'));
  util = new Util(this);

  constructor(private config: ConfigService) {
    super(config.get('token'), { restMode: true });
  }

  async onApplicationBootstrap() {
    await this.connect();

    const activities: ActivityPartial[] = [
      {
        name: 'for incoming mail',
        type: 3,
      },
      {
        name: 'mailing lists',
        type: 2,
      },
      {
        name: 'deliverability',
        type: 5,
      },
      {
        name: 'uptime',
        type: 5,
      },
      {
        name: 'with friends',
        type: 0,
      },
    ];
    await this.editStatus('dnd', activities[Math.floor(Math.random() * activities.length)]);
    setInterval(() => {
      this.editStatus('dnd', activities[Math.floor(Math.random() * activities.length)]);
    }, 15000);
  }

  onApplicationShutdown() {
    this.disconnect({ reconnect: false });
  }
}
