import { getOAuthPublicKey } from 'api/oauth';
import { importJWK, jwtVerify } from 'jose';

/**
 * Verifies that Noona issued the ID token for this app.
 * Only use the company and user from the claims this returns, never from a token that was just decoded.
 */
export const verifyIdToken = async (idToken: string) => {
	const { data: publicKey } = await getOAuthPublicKey();
	const { payload } = await jwtVerify(idToken, await importJWK({ ...publicKey }), {
		issuer: 'api.noona.is',
		audience: process.env.CLIENT_ID!,
		clockTolerance: '1 minute',
	});

	return { companyId: payload['company_id'] as string, userId: payload.sub! };
};
