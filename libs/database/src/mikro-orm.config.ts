import { Account, Metadata } from './entities/account.entity';
import { Domain } from './entities/domain.entity';
import { Infraction } from './entities/infraction.entity';
import { List } from './entities/list.entity';
import { Mailbox } from './entities/mailbox.entity';
import { Route } from './entities/route.entity';

export default {
	entities: [Account, Domain, Infraction, List, Mailbox, Metadata, Route],
	dbName: 'librebird',
	type: 'postgresql',
};
