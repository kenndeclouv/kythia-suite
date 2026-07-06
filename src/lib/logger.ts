import { error, info, trace, warn } from '@tauri-apps/plugin-log';

/**
 * Standard Production Logger
 * Replaces console.log/error/warn with disk-persisted Tauri logs.
 */
export const logger = {
	info: (message: string, ...args: unknown[]) => {
		info(`${message} ${args.length > 0 ? JSON.stringify(args) : ''}`);
	},
	error: (message: string, ...args: unknown[]) => {
		error(`${message} ${args.length > 0 ? JSON.stringify(args) : ''}`);
	},
	warn: (message: string, ...args: unknown[]) => {
		warn(`${message} ${args.length > 0 ? JSON.stringify(args) : ''}`);
	},
	trace: (message: string, ...args: unknown[]) => {
		trace(`${message} ${args.length > 0 ? JSON.stringify(args) : ''}`);
	},
};
