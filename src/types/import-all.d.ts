declare module 'import-all.macro' {
	export = importAll ;
	declare function importAll<T = Record<string, unknown>>(glob: string): Promise<T>;
	export function sync<T = Record<string, unknown>>(glob: string): T;
}
