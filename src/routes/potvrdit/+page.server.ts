import { fail } from '@sveltejs/kit';
import { checkConfirmToken, confirmSubscriber } from '#lib/server/subscribers.ts';
import type { Actions, PageServerLoad } from './$types';

// Only look the token up here. Mail scanners open links, so confirming needs a POST, which the page
// sends by itself once it runs in a real browser.
export const load: PageServerLoad = async ({ url }) => {
	const token = url.searchParams.get('token');
	if (typeof token !== 'string' || !token)
		return { info: { state: 'invalid' as const }, token: '' };
	try {
		return { info: await checkConfirmToken(token), token };
	} catch (error) {
		console.error('checkConfirmToken failed', error);
		return { info: null, token, error: 'Odkaz se nepodařilo ověřit. Zkuste to prosím později.' };
	}
};

export const actions: Actions = {
	default: async ({ request }) => {
		const token = (await request.formData()).get('token');
		if (typeof token !== 'string' || !token) return { result: { state: 'invalid' as const } };
		try {
			return { result: await confirmSubscriber(token) };
		} catch (error) {
			console.error('confirmSubscriber failed', error);
			return fail(500, { error: 'Odběr se nepodařilo potvrdit. Zkuste to prosím později.' });
		}
	}
};
