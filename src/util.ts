import { exec } from 'child_process';

export class Util {
	static exec<T>(command: string) {
		return new Promise<T | string>((res, rej) => {
			let output = '';

			const execution = exec(command);
			execution.stdout.on('data', (chunk) => {
				output += chunk;
			});
			execution.stderr.on('data', (chunk) => {
				output += chunk;
			});
			execution.on('error', (error) => {
				output += error;
			});

			execution.once('close', (code) => {
				execution.stdout.off('data', (chunk) => {
					output += chunk;
				});
				execution.stderr.off('data', (chunk) => {
					output += chunk;
				});
				if (code !== 0) rej(new Error(output));
				res(output);
			});
		});
	}
}
