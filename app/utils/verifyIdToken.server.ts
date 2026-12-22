import { getOAuthPublicKey } from 'api/oauth';
import { importJWK, jwtVerify } from 'jose';

/**
 * Verifies that Noona issued the ID token for this app.
 * Only use the company this returns, never one from a token that was just decoded.
 */
export const verifyIdToken = async (idToken: string) => {
	// jose skips the audience check when the audience is empty
	if (!process.env.CLIENT_ID) throw new Error('CLIENT_ID is not set');

	const { data: publicKey } = await getOAuthPublicKey();
	const { payload } = await jwtVerify(idToken, await importJWK({ ...publicKey }), {
		issuer: 'api.noona.is',
		audience: process.env.CLIENT_ID,
	});

	return { companyId: payload['company_id'] as string };
};
