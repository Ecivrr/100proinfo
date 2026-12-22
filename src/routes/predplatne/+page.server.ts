import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';

// Order page for the recurring Stovka payment (GoPay "URL opakované platby").
// The GoPay gateway isn't connected yet (task T19), so the action only validates the form.
export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const email = data.get('email');
		if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			return fail(400, { error: 'Zadejte prosím platnou e-mailovou adresu.' });
		}
		if (data.get('recurringConsent') !== 'on') {
			return fail(400, { error: 'Bez souhlasu s opakovanou platbou nelze předplatné objednat.' });
		}
		return { ok: true };
	}
};
