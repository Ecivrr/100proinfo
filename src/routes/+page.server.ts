import { fail } from '@sveltejs/kit';
import { ORIGIN } from '$app/env/private';
import type { Actions, PageServerLoad } from './$types';
import { TOPIC_SLUGS } from '#lib/topics.ts';
import { submitSignup, type SignupInput } from '#lib/server/subscribers.ts';
import type { Plan } from '#lib/plans.ts';

const validTema = (value: FormDataEntryValue | string | null) =>
	typeof value === 'string' && TOPIC_SLUGS.has(value) ? value : null;

const strings = (data: FormData, key: string) =>
	data.getAll(key).filter((v): v is string => typeof v === 'string');

export const load: PageServerLoad = ({ url }) => {
	return { tema: validTema(url.searchParams.get('tema')) };
};

export const actions: Actions = {
	default: async ({ request, url }) => {
		try {
			const data = await request.formData();
			const rawPlan = data.get('plan');
			if (rawPlan !== 'zdarma' && rawPlan !== 'stovka') {
				return fail(400, { error: 'Vyberte si předplatné.' });
			}
			const plan: Plan = rawPlan;
			const isStovka = plan === 'stovka';

			if (isStovka && data.get('recurringConsent') !== 'on') {
				return fail(400, { error: 'Bez souhlasu s opakovanou platbou nelze předplatné objednat.' });
			}

			const input: SignupInput = {
				email: strings(data, 'email')[0]?.trim() ?? '',
				plan,
				topics: strings(data, 'topics'),
				alsoInterested: isStovka ? [] : strings(data, 'also'),
				parties: isStovka ? strings(data, 'parties') : [],
				consent: data.get('consent') === 'on',
				partyConsent: isStovka && data.get('partyConsent') === 'on',
				testPaid: isStovka && data.get('testPaid') === '1',
				tema: validTema(data.get('tema'))
			};

			const result = await submitSignup(input, ORIGIN || url.origin);
			if (!result.ok) return fail(400, { error: result.error });
			return { ok: true, plan: result.plan, emailed: result.emailed };
		} catch (err) {
			console.error('Sign-up failed', err);
			return fail(500, { error: 'Něco se pokazilo. Zkuste to prosím znovu.' });
		}
	}
};
