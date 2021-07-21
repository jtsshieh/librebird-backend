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

const { spawn } = require('child_process');
const signale = require('signale');

const [,,command, program = 'api'] = process.argv;

signale.debug(`Running ${command} script for the program ${program}...`);

const extensions = {
	webpack: '.js',
	devWebpackPath: '.dev.js',
};
const prefix = 'tools/package-scripts/webpack/webpack.config';
const commandMap = {
	'build': `rimraf dist/apps/${program} && npx nest build ${program} --webpackPath=${prefix}${extensions.webpack}`,
	'start': `npx nest start ${program} --webpackPath=${prefix}${extensions.webpack}`,
	'dev': `npx nest start ${program} --watch --webpackPath=${prefix}${extensions.webpack}`,
	'debug': `npx nest build ${program} --watch --webpackPath=${prefix}${extensions.devWebpackPath}`,
	'start-prod': `node dist/apps/${program}/main.js`,
};

spawn(commandMap[command], { stdio: 'inherit', shell: true });
