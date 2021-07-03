const { spawn } = require('child_process');

const [,,command, program = 'api'] = process.argv;

console.log(`Running command ${command} for the program ${program}`);

const webpackPath = 'tools/webpack/webpack.config.js';
const devWebpackPath = 'tools/webpack/webpack.config.dev.js';

const commandMap = {
	'build': `npx nest build ${program} --webpackPath=${webpackPath}`,
	'start': `npx nest start ${program} --webpackPath=${webpackPath}`,
	'dev': `npx nest start ${program} --watch --webpackPath=${webpackPath}`,
	'debug': `npx nest build ${program} --watch --webpackPath=${devWebpackPath}`,
	'start-prod': `node dist/apps/${program}/main.js`,
};

spawn(commandMap[command], { stdio: 'inherit', shell: true });
