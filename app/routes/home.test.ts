import { exportJWK, generateKeyPair, SignJWT, type KeyLike } from 'jose';
import { beforeAll, beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ publicKey: {}, getUserByCompanyId: vi.fn() }));

vi.mock('api/oauth', () => ({ getOAuthPublicKey: async () => ({ data: mocks.publicKey }) }));
vi.mock('~/db/getUserByCompanyId', () => ({ getUserByCompanyId: mocks.getUserByCompanyId }));

import { loader } from './home';

let noonaKey: KeyLike;
let otherKey: KeyLike;

const sign = (key: KeyLike, { issuer = 'api.noona.is', audience = 'client-id', expires = '30m' } = {}) =>
	new SignJWT({ company_id: 'company' }).setProtectedHeader({ alg: 'RS256' }).setIssuer(issuer).setAudience(audience).setExpirationTime(expires).sign(key);

const openApp = (idToken: string) => loader({ request: new Request(`http://localhost/home?id_token=${idToken}`), params: {}, context: {} });

beforeAll(async () => {
	process.env.CLIENT_ID = 'client-id';
	const keys = await generateKeyPair('RS256');
	noonaKey = keys.privateKey;
	otherKey = (await generateKeyPair('RS256')).privateKey;
	Object.assign(mocks.publicKey, await exportJWK(keys.publicKey), { alg: 'RS256' });
});

beforeEach(() => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	mocks.getUserByCompanyId.mockReset();
	mocks.getUserByCompanyId.mockResolvedValue({
		email: 'owner@example.com',
		token: { accessToken: 'access-token', refreshToken: 'refresh-token' },
	});
});

test("opens the app for the token's company without sending Noona tokens to the browser", async () => {
	expect(await openApp(await sign(noonaKey))).toEqual({ user: { email: 'owner@example.com' } });
	expect(mocks.getUserByCompanyId).toHaveBeenCalledWith({ companyId: 'company' });
});

test.each([
	['forged', () => sign(otherKey)],
	['expired', () => sign(noonaKey, { expires: '-1m' })],
	['from another issuer', () => sign(noonaKey, { issuer: 'someone-else' })],
	['issued for another app', () => sign(noonaKey, { audience: 'another-app' })],
])('rejects a token that is %s', async (_, createToken) => {
	const response = (await openApp(await createToken())) as Response;

	expect(response.status).toBe(401);
	expect(mocks.getUserByCompanyId).not.toHaveBeenCalled();
});

test('rejects every token when CLIENT_ID is not set', async () => {
	vi.stubEnv('CLIENT_ID', '');
	const response = (await openApp(await sign(noonaKey))) as Response;
	vi.unstubAllEnvs();

	expect(response.status).toBe(401);
});
