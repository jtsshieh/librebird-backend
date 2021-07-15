/* This file is a part of Librebird.
 *
 * Copyright (C) 2021 Rahul Kissoon <weeb_hiroyuki@outlook.com>, Justin Shieh <jtsshieh@outlook.com>
 *
 * Librebird is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Librebird is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS for a particular purpose.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * with Librebird.  If not, see <https://www.gnu.org/licenses/>.
 */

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
