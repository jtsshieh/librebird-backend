import { exec } from 'child_process';
import hastebin from 'hastebin-gen';

export class Util {
	static exec<T>(command: string) {
		return new Promise<T | string>((res, rej) => {
			let output = '';

			const execution = exec(command);
			const listener = (chunk: any) => {
				output += chunk;
			};

			if (execution.stdout) execution.stdout.on('data', listener);
			if (execution.stderr) execution.stderr.on('data', listener);

			execution.on('error', listener);

			execution.once('close', (code) => {
				if (execution.stdout) execution.stdout.off('data', listener);
				if (execution.stderr) execution.stderr.off('data', listener);
				if (code !== 0) rej(new Error(output));
				res(output);
			});
		});
	}

	static async upload(text: string, extension = 'txt') {
		const url = await hastebin(text, {
			extension,
			url: 'https://hastebin.com',
		});
		return url;
	}
}
