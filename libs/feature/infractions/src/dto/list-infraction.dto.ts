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

import { IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';
import { InfractionPenalty } from '@librebird/database';

export class ListInfractionDto {
	@IsString()
	@IsOptional()
	target?: string;

	@IsString()
	@IsOptional()
	mod?: string;

	@IsIn(Object.keys(InfractionPenalty))
	@IsOptional()
	action?: InfractionPenalty;

	@IsISO8601()
	@IsOptional()
	issuedBefore?: string;

	@IsISO8601()
	@IsOptional()
	issuedAfter?: string;

	@IsISO8601()
	@IsOptional()
	expiresBefore?: string;

	@IsISO8601()
	@IsOptional()
	expiresAfter?: string;
}
