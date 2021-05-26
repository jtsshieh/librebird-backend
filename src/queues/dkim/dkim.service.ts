import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { DKIMJob } from './dkim-job.interface';

@Injectable()
export class DKIMService {
	constructor(@InjectQueue('dkim') public queue: Queue<DKIMJob>) { }
}
