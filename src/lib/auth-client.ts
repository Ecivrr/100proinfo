import { createAuthClient } from 'better-auth/svelte';
import { passkeyClient } from '@better-auth/passkey/client';

// Browser-side Better Auth client. Talks to the handler mounted by `svelteKitHandler`
// in `hooks.server.ts` on the same origin.
export const authClient = createAuthClient({
	plugins: [passkeyClient()]
});
