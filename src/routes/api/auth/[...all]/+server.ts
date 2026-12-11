import { toSvelteKitHandler } from 'better-auth/svelte-kit';
import { auth } from '#lib/server/auth.ts';

// Serves Better Auth's HTTP endpoints (used by the browser client, e.g. passkeys).
// `svelteKitHandler` in hooks.server.ts only handles these when the request origin
// equals ORIGIN; behind the dev proxy the server sees http://, so they land here instead.
const handler = toSvelteKitHandler(auth);

export const GET = handler;
export const POST = handler;
