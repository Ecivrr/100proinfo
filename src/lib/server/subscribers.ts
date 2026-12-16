/**
 * Sign-up / double opt-in logic. CONTRACT: the signatures below are fixed; agent A implements the bodies.
 * Pages call only these functions.
 */
import type { Plan } from '#lib/plans.ts';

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

export type SignupResult = { ok: true } | { ok: false; error: string }; // error: Czech, user-facing

/** Validate, upsert as pending (re-signup replaces choices, resets token), send confirmation e-mail. */
export async function submitSignup(input: SignupInput, origin: string): Promise<SignupResult> {
	void input;
	void origin;
	throw new Error('not implemented');
}

export type TokenInfo =
	| { state: 'valid'; email: string; plan: Plan }
	| { state: 'already'; email: string; plan: Plan }
	| { state: 'expired' }
	| { state: 'invalid' };

/** Look up a confirmation token without changing anything (GET /potvrdit). */
export async function checkConfirmToken(token: string): Promise<TokenInfo> {
	void token;
	throw new Error('not implemented');
}

/** Confirm the subscriber (POST /potvrdit). Returns the resulting state. */
export async function confirmSubscriber(token: string): Promise<TokenInfo> {
	void token;
	throw new Error('not implemented');
}

/** Delete the subscriber for a manage token (POST /odhlasit). true if a row was deleted. */
export async function unsubscribe(token: string): Promise<boolean> {
	void token;
	throw new Error('not implemented');
}
