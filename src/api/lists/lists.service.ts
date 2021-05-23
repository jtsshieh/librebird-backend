import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ListPostDto } from 'src/dto/list-post.dto';
import { GenericException } from 'src/exceptions/generic.exception';
import { PrismaService } from 'src/prisma/prisma.service';
import { createTransport } from 'nodemailer';
import { readFile } from 'fs/promises';

@Injectable()
export class ListsService {
	token = <string>(this.config.get('lists.token'));

	constructor(private db: PrismaService, private config: ConfigService) { }

	async post(body: ListPostDto) {
		const list = await this.db.list.findFirst({ where: { address: body.list }, include: { owner: true } });
		if (!list) throw new GenericException('Please specify a valid list.', HttpStatus.NOT_FOUND);
		if (!list.active) throw new GenericException('The queried list is not active.', HttpStatus.FORBIDDEN);
		if (!list.memberAddresses.includes(body.sender)) throw new GenericException('The sender is not a member of this list.', HttpStatus.FORBIDDEN);

		const transport = createTransport({ auth: { user: list.address } });

		const dkim = await readFile(`/etc/opendkim/keys/${list.address}/dkim.private`, { encoding: 'utf8' });

		let { text, htmlBody } = body;
		const divider = '_______________________________________________';
		text += `\n${divider}\n<${list.address}> mailing list owned by <${list.owner.email}>\nTo opt out of this list, mail to <unsubscribe-${list.address}>.`;
		htmlBody += `<br>${divider}\n<a href="mailto:${list.address}">${list.address}</a> mailing list owned by <a href="mailto:${list.owner.email}">${list.owner.email}</a><br>To opt out of this list, mail to <a href="mailto:unsubscribe-${list.address}">unsubscribe-${list.address}</a>`;

		for (const member of list.memberAddresses) {
			transport.sendMail({
				from: list.address,
				to: member,
				replyTo: body.sender,
				text,
				html: htmlBody,
				list: {
					'List-Id': list.address,
					'List-Unsubscribe': `<mailto:unsubscribe-${list.address}>`,
					'List-Post': list.address,
					'List-Help': list.owner.email,
				},
				dkim: {
					domainName: list.address.split('@')[1],
					privateKey: dkim,
					keySelector: 'dkim',
					hashAlgo: 'rsa',
				},
			});
		}

		return { message: `Mailing list email with message ID ${body.messageId} successfully sent.` };
	}
}
