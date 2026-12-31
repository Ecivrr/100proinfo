import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

/** Runs once when the server starts: applies the migrations in drizzle/ that this database does not have yet. */
export const init: ServerInit = async () => {
	if (building) return;
	await migrate(db, { migrationsFolder: './drizzle' });
};

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
