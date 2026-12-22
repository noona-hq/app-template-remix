import { PrismaClient } from '@prisma/client';
import { AxiosError, AxiosHeaders } from 'axios';
import { errors } from 'jose';
import { beforeEach, expect, test, vi } from 'vitest';
import { logError } from './logError.server';

const log = vi.spyOn(console, 'error');

beforeEach(() => {
	log.mockReset();
	log.mockImplementation(() => {});
});

test('an axios error is logged without headers and parameters', () => {
	const headers = new AxiosHeaders({ Authorization: 'Bearer secret' });
	const config = { method: 'post', url: '/v1/hq/oauth/token', params: { client_secret: 'secret' }, headers };
	logError(new AxiosError('failed', 'ECONNREFUSED', config));

	expect(log.mock.calls).toEqual([['post /v1/hq/oauth/token failed: ECONNREFUSED']]);
});

test('a Prisma validation error is logged without the values of the call', async () => {
	const token = { accessToken: 'secret', refreshToken: 'secret', expiresAt: new Date(NaN) };
	const error = await new PrismaClient({ datasourceUrl: 'mongodb://localhost/test' }).user.create({ data: { companyId: 'company', email: 'user@example.com', token } }).catch((e) => e);
	expect(error.message).toContain('secret');
	logError(error);

	expect(log.mock.calls).toEqual([[expect.stringMatching(/^PrismaClientValidationError: .*expiresAt/)]]);
	expect(log.mock.calls[0][0]).not.toContain('secret');
});

test('an expired ID token is logged without its contents', () => {
	logError(Object.assign(new errors.JWTExpired('expired'), { payload: { email: 'user@example.com' } }));

	expect(log.mock.calls).toEqual([[expect.stringContaining('JWTExpired: expired')]]);
});
