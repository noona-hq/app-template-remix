import { Prisma } from '@prisma/client';
import { isAxiosError } from 'axios';

/** Use this instead of console.error: raw axios and Prisma errors include the client secret and the user's Noona tokens. */
export const logError = (error: unknown) => {
	if (isAxiosError(error)) {
		console.error(`${error.config?.method} ${error.config?.url} failed: ${error.response?.status ?? error.code}`);
		return;
	}
	if (error instanceof Prisma.PrismaClientValidationError) {
		// The lines before the last one repeat the whole call, with its values
		console.error(`${error.name}: ${error.message.split('\n').at(-1)}`);
		return;
	}
	// Only the stack: errors can carry data, such as jose's, which hold the decoded ID token
	console.error(error instanceof Error ? error.stack : error);
};
