const { spawn } = require('child_process');
const signale = require('signale');

const [,,command, program = 'api'] = process.argv;

signale.debug(`Running ${command} script for the program ${program}...`);

const extensions = {
	webpack: '.js',
	devWebpackPath: '.dev.js',
};
const prefix = 'tools/webpack/webpack.config';
const commandMap = {
	'build': `npx nest build ${program} --webpackPath=${prefix}${extensions.webpack}`,
	'start': `npx nest start ${program} --webpackPath=${prefix}${extensions.webpack}`,
	'dev': `npx nest start ${program} --watch --webpackPath=${prefix}${extensions.webpack}`,
	'debug': `npx nest build ${program} --watch --webpackPath=${prefix}${extensions.devWebpackPath}`,
	'start-prod': `node dist/apps/${program}/main.js`,
};

spawn(commandMap[command], { stdio: 'inherit', shell: true });
