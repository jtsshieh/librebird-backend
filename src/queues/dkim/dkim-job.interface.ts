export enum DKIMJobAction {
	Create,
	Delete,
}

export interface DKIMJob {
	action: DKIMJobAction;
	domain: string;
}
