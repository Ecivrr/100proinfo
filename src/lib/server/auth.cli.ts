// Config used only by `npm run auth:schema` to generate the Drizzle schema.
// The Better Auth CLI cannot load `auth.ts` once it imports `@better-auth/passkey`
// together with SvelteKit's `$app/*` modules, so this file avoids those imports.
// Keep the options that affect the database schema in sync with `auth.ts`.
import { betterAuth } from 'better-auth/minimal';
import { passkey } from '@better-auth/passkey';

export const auth = betterAuth({
	emailAndPassword: { enabled: true },
	plugins: [passkey({ rpName: '100proinfo' })]
});
