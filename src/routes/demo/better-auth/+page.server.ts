import { redirect } from '@sveltejs/kit';
import { getAuthenticatorName } from '@better-auth/passkey';
import type { Actions } from './$types';
import type { PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) {
		return redirect(302, '/demo/better-auth/login');
	}

	const passkeys = await auth.api.listPasskeys({ headers: event.request.headers });

	return {
		user: event.locals.user,
		passkeys: passkeys.map((p) => ({
			id: p.id,
			label: p.name || getAuthenticatorName(p.aaguid) || 'Passkey',
			createdAt: p.createdAt
		}))
	};
};

export const actions: Actions = {
	signOut: async (event) => {
		await auth.api.signOut({
			headers: event.request.headers
		});
		return redirect(302, '/demo/better-auth/login');
	}
};
