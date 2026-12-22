import { isAxiosError } from 'axios';

/** Use this instead of console.error: a raw axios error includes the client secret and the user's Noona tokens. */
export const logError = (error: unknown) => {
	if (!isAxiosError(error)) {
		console.error(error);
		return;
	}
	console.error(`${error.config?.method} ${error.config?.url} failed: ${error.response?.status ?? error.code}`);
};
