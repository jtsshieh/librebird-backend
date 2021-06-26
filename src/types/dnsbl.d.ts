declare module 'dnsbl' {
	export interface Lookup {
		listed: boolean;
		txt?: string[][];
	}

	export interface Batch {
		blacklist: string;
		address: string;
		listed: boolean;
	}

	interface Options {
		servers: string | string[];
		timeout: number;
		concurrency: number;
		includeTxt: boolean;
	}

	export function lookup(address: string, blacklist: string, options?: Partial<Options>): Promise<Lookup>;
	export function batch(addresses: string[], blacklists: string[], options?: Partial<Options>): Promise<Batch[]>;
}
