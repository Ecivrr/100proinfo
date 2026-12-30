/**
 * Sign-up logic. Pages call only these functions.
 *
 * - Zdarma: double opt-in. Saved as pending, confirmed by the link in the e-mail.
 * - Stovka: no opt-in link. The payment activates the subscription, the e-mail only confirms the order.
 *
 * Note: confirm_token_hash is KEPT after confirmation, so a repeated click on the link is
 * reported as 'already' (status tells the states apart).
 */
import { and, eq, or } from 'drizzle-orm';
import type { Plan } from '#lib/plans.ts';
import { TOPIC_SLUGS, topicLabel } from '#lib/topics.ts';
import { PARTIES, PARTY_SLUGS } from '#lib/parties.ts';
import { CONSENT_TEXT, PARTY_CONSENT_TEXT } from '#lib/consent.ts';
import { db } from '#lib/server/db/index.ts';
import { subscriber, subscriberParty, subscriberTopic } from '#lib/server/db/schema.ts';
import { confirmationEmail, orderEmail, sendEmail } from '#lib/server/email.ts';
import { hashToken, newToken } from '#lib/server/tokens.ts';

export type SignupInput = {
	email: string;
	plan: Plan;
	topics: string[]; // topics the plan covers (Zdarma: exactly 1; Stovka: 1..21)
	alsoInterested: string[]; // Zdarma: other ticked topics (rule A12); Stovka: []
	parties: string[]; // Stovka only; must be [] for Zdarma
	consent: boolean; // general consent (required)
	partyConsent: boolean; // explicit consent, required when parties.length > 0
	testPaid: boolean; // mock payment button pressed (Stovka)
	tema: string | null; // ?tema=<slug> from the URL, if valid
};

export type SignupResult =
	| { ok: true; plan: Plan; emailed: boolean } // emailed: false = Stovka is active, but its e-mail failed
	| { ok: false; error: string }; // error: Czech, user-facing

const CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const unique = (list: unknown): string[] =>
	Array.isArray(list) ? [...new Set(list.filter((x): x is string => typeof x === 'string'))] : [];

type CleanSignup = {
	email: string;
	plan: Plan;
	topics: string[];
	alsoInterested: string[];
	parties: string[];
	payment: 'none' | 'test_paid';
	tema: string | null;
};

function validate(
	input: SignupInput
): { ok: true; data: CleanSignup } | { ok: false; error: string } {
	const email = String(input.email ?? '')
		.trim()
		.toLowerCase();
	if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
		return { ok: false, error: 'Zadejte prosím platnou e-mailovou adresu.' };
	}

	const plan = input.plan;
	if (plan !== 'zdarma' && plan !== 'stovka') {
		return { ok: false, error: 'Vyberte prosím plán.' };
	}

	const topics = unique(input.topics);
	if (topics.some((t) => !TOPIC_SLUGS.has(t))) {
		return { ok: false, error: 'Vybrané téma neexistuje.' };
	}
	if (plan === 'zdarma' && topics.length !== 1) {
		return { ok: false, error: 'V plánu Zdarma vyberte prosím právě jedno téma.' };
	}
	if (plan === 'stovka' && topics.length < 1) {
		return { ok: false, error: 'Vyberte prosím alespoň jedno téma.' };
	}

	const alsoInterested =
		plan === 'stovka'
			? []
			: unique(input.alsoInterested).filter((t) => TOPIC_SLUGS.has(t) && !topics.includes(t));

	// GDPR Art. 9: party data is never stored for Zdarma.
	const parties = plan === 'stovka' ? unique(input.parties) : [];
	if (parties.some((p) => !PARTY_SLUGS.has(p))) {
		return { ok: false, error: 'Vybraná strana neexistuje.' };
	}
	if (parties.length > 0 && input.partyConsent !== true) {
		return {
			ok: false,
			error:
				'Pro sledování stran potřebujeme váš výslovný souhlas. Zaškrtněte ho, nebo strany odeberte.'
		};
	}

	if (input.consent !== true) {
		return { ok: false, error: 'Bez souhlasu se zpracováním vám nemůžeme nic posílat.' };
	}

	// The payment activates Stovka, so it can't be ordered without one.
	if (plan === 'stovka' && input.testPaid !== true) {
		return { ok: false, error: 'Předplatné Stovka začne platit až po zaplacení.' };
	}

	const tema = typeof input.tema === 'string' && TOPIC_SLUGS.has(input.tema) ? input.tema : null;

	return {
		ok: true,
		data: {
			email,
			plan,
			topics,
			alsoInterested,
			parties,
			payment: plan === 'stovka' ? 'test_paid' : 'none',
			tema
		}
	};
}

/** Validate, save (Zdarma as pending, paid Stovka as confirmed) and send the matching e-mail. */
export async function submitSignup(input: SignupInput, origin: string): Promise<SignupResult> {
	const checked = validate(input);
	if (!checked.ok) return checked;
	const s = checked.data;

	const now = new Date();
	const confirm = newToken();
	const manage = newToken();
	const hasParties = s.parties.length > 0;
	const paid = s.plan === 'stovka';

	const values = {
		plan: s.plan,
		status: paid ? ('confirmed' as const) : ('pending' as const),
		consentText: CONSENT_TEXT,
		consentAt: now,
		partyConsentText: hasParties ? PARTY_CONSENT_TEXT : null,
		partyConsentAt: hasParties ? now : null,
		payment: s.payment,
		tema: s.tema,
		confirmTokenHash: paid ? null : confirm.hash,
		confirmTokenExpiresAt: paid ? null : new Date(now.getTime() + CONFIRM_TTL_MS),
		manageTokenHash: manage.hash,
		confirmedAt: paid ? now : null
	};

	const stored = await db.transaction(async (tx) => {
		// Insert, or replace a pending row. A confirmed row is left untouched (returns nothing),
		// except that paying upgrades a confirmed Zdarma to Stovka.
		const [row] = await tx
			.insert(subscriber)
			.values({ email: s.email, ...values })
			.onConflictDoUpdate({
				target: subscriber.email,
				set: values,
				setWhere: paid
					? or(eq(subscriber.status, 'pending'), eq(subscriber.plan, 'zdarma'))
					: eq(subscriber.status, 'pending')
			})
			.returning({ id: subscriber.id });
		if (!row) return false;

		await tx.delete(subscriberTopic).where(eq(subscriberTopic.subscriberId, row.id));
		await tx.delete(subscriberParty).where(eq(subscriberParty.subscriberId, row.id));
		await tx
			.insert(subscriberTopic)
			.values([
				...s.topics.map((topic) => ({ subscriberId: row.id, topic, role: 'main' as const })),
				...s.alsoInterested.map((topic) => ({ subscriberId: row.id, topic, role: 'also' as const }))
			]);
		if (hasParties) {
			await tx
				.insert(subscriberParty)
				.values(s.parties.map((party) => ({ subscriberId: row.id, party })));
		}
		return true;
	});

	// Already confirmed: change nothing, send nothing, and don't reveal that the address exists.
	if (!stored) return { ok: true, plan: s.plan, emailed: true };

	const base = origin.replace(/\/+$/, '');
	const unsubscribeUrl = `${base}/odhlasit?token=${manage.raw}`;
	const topicLabels = s.topics.map(topicLabel);
	const mail = paid
		? orderEmail({
				unsubscribeUrl,
				termsUrl: `${base}/obchodni-podminky`,
				topicLabels,
				partyLabels: PARTIES.filter((p) => s.parties.includes(p.slug)).map((p) => p.label)
			})
		: confirmationEmail({
				confirmUrl: `${base}/potvrdit?token=${confirm.raw}`,
				unsubscribeUrl,
				topicLabels
			});

	try {
		await sendEmail({ to: s.email, ...mail });
	} catch (err) {
		console.error('Failed to send the sign-up e-mail', err);
		// A paid subscription is already active: an error here would make people pay again.
		if (paid) return { ok: true, plan: s.plan, emailed: false };
		return { ok: false, error: 'E-mail se nepodařilo odeslat. Zkuste to prosím znovu.' };
	}
	return { ok: true, plan: s.plan, emailed: true };
}

export type TokenInfo =
	| { state: 'valid'; email: string; plan: Plan }
	| { state: 'already'; email: string; plan: Plan }
	| { state: 'expired' }
	| { state: 'invalid' };

async function findByConfirmToken(token: string) {
	if (typeof token !== 'string' || token.length === 0 || token.length > 200) return undefined;
	const [row] = await db
		.select({
			id: subscriber.id,
			email: subscriber.email,
			plan: subscriber.plan,
			status: subscriber.status,
			expiresAt: subscriber.confirmTokenExpiresAt
		})
		.from(subscriber)
		.where(eq(subscriber.confirmTokenHash, hashToken(token)))
		.limit(1);
	return row;
}

type ConfirmRow = NonNullable<Awaited<ReturnType<typeof findByConfirmToken>>>;

function stateOf(row: ConfirmRow | undefined): TokenInfo {
	if (!row) return { state: 'invalid' };
	if (row.status === 'confirmed') return { state: 'already', email: row.email, plan: row.plan };
	if (!row.expiresAt || row.expiresAt.getTime() < Date.now()) return { state: 'expired' };
	return { state: 'valid', email: row.email, plan: row.plan };
}

/** Look up a confirmation token without changing anything (GET /potvrdit). */
export async function checkConfirmToken(token: string): Promise<TokenInfo> {
	return stateOf(await findByConfirmToken(token));
}

/** Confirm the subscriber (POST /potvrdit). Returns the resulting state. */
export async function confirmSubscriber(token: string): Promise<TokenInfo> {
	const row = await findByConfirmToken(token);
	const info = stateOf(row);
	if (info.state !== 'valid' || !row) return info;

	const updated = await db
		.update(subscriber)
		.set({ status: 'confirmed', confirmedAt: new Date() })
		.where(and(eq(subscriber.id, row.id), eq(subscriber.status, 'pending')))
		.returning({ id: subscriber.id });
	// Confirmed or deleted concurrently: report the current state.
	if (updated.length === 0) return stateOf(await findByConfirmToken(token));
	return info;
}

/** Delete the subscriber for a manage token (POST /odhlasit). true if a row was deleted. */
export async function unsubscribe(token: string): Promise<boolean> {
	if (typeof token !== 'string' || token.length === 0 || token.length > 200) return false;
	const deleted = await db
		.delete(subscriber)
		.where(eq(subscriber.manageTokenHash, hashToken(token)))
		.returning({ id: subscriber.id });
	return deleted.length > 0;
}
