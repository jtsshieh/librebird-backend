const { spawn } = require('child_process');

const [,,command, program = 'api'] = process.argv;

console.log(`Running command ${command} for the program ${program}`);

const commandMap = {
	'build': 'npx nest build $program',
	'start': 'npx nest start $program',
	'dev': 'npx nest start $program --watch',
	'debug': 'npx nest start $program --debug --watch',
	'start-prod': 'node dist/apps/$program/main.js',
};

spawn(commandMap[command].replace('$program', program), { stdio: 'inherit', shell: true });
