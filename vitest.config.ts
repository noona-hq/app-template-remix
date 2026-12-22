import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			'~': path.resolve(__dirname, './app'),
			api: path.resolve(__dirname, './api'),
		},
	},
});
