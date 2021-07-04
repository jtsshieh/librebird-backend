import { BotService } from './bot-service.token';
import { Inject } from '@nestjs/common';

export const InjectBot = () => Inject(BotService);
