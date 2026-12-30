import { pgTable, text, timestamp, uuid, primaryKey, index } from 'drizzle-orm/pg-core';

export * from './auth.schema';

/** One row per e-mail. Zdarma: pending -> confirmed by e-mail. Paid Stovka: confirmed at once. Unsubscribing deletes the row. */
export const subscriber = pgTable(
	'subscriber',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		email: text('email').notNull().unique(), // stored lower-cased
		plan: text('plan', { enum: ['zdarma', 'stovka'] }).notNull(),
		status: text('status', { enum: ['pending', 'confirmed'] })
			.notNull()
			.default('pending'),
		consentText: text('consent_text').notNull(),
		consentAt: timestamp('consent_at', { withTimezone: true }).notNull(),
		partyConsentText: text('party_consent_text'), // Stovka with parties only
		partyConsentAt: timestamp('party_consent_at', { withTimezone: true }),
		payment: text('payment', { enum: ['none', 'test_paid'] })
			.notNull()
			.default('none'), // mock until a payment provider is chosen (T19)
		tema: text('tema'), // ?tema=<slug> the visitor arrived with
		confirmTokenHash: text('confirm_token_hash'), // sha256 hex of the one-time token; null once confirmed
		confirmTokenExpiresAt: timestamp('confirm_token_expires_at', { withTimezone: true }),
		manageTokenHash: text('manage_token_hash').notNull(), // sha256 hex of the long-lived unsubscribe token
		confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.notNull()
			.defaultNow()
			.$onUpdate(() => new Date())
	},
	(t) => [
		index('subscriber_confirm_token_idx').on(t.confirmTokenHash),
		index('subscriber_manage_token_idx').on(t.manageTokenHash)
	]
);

/** role 'main' = topics the plan covers; 'also' = ticked on the form but dropped by Zdarma (rule A12). */
export const subscriberTopic = pgTable(
	'subscriber_topic',
	{
		subscriberId: uuid('subscriber_id')
			.notNull()
			.references(() => subscriber.id, { onDelete: 'cascade' }),
		topic: text('topic').notNull(),
		role: text('role', { enum: ['main', 'also'] }).notNull()
	},
	(t) => [primaryKey({ columns: [t.subscriberId, t.topic] })]
);

/** Followed parties. Stovka only, and only with the explicit party consent (GDPR Art. 9). Never for Zdarma. */
export const subscriberParty = pgTable(
	'subscriber_party',
	{
		subscriberId: uuid('subscriber_id')
			.notNull()
			.references(() => subscriber.id, { onDelete: 'cascade' }),
		party: text('party').notNull()
	},
	(t) => [primaryKey({ columns: [t.subscriberId, t.party] })]
);
