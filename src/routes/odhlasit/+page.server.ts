import { fail } from '@sveltejs/kit';
import { unsubscribe } from '#lib/server/subscribers.ts';
import type { Actions, PageServerLoad } from './$types';

// Don't look the token up on GET; deleting happens only on POST.
export const load: PageServerLoad = ({ url }) => {
	const token = url.searchParams.get('token') ?? '';
	return { token, hasToken: token !== '' };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const token = (await request.formData()).get('token');
		if (typeof token !== 'string' || !token) return { done: false };
		try {
			return { done: await unsubscribe(token) };
		} catch (error) {
			console.error('unsubscribe failed', error);
			return fail(500, { error: 'Odhlášení se nepodařilo. Zkuste to prosím později.' });
		}
	}
};
