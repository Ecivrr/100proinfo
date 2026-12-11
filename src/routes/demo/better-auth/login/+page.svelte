<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.ts';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();

	let passkeyMessage = $state('');

	async function signInWithPasskey(autoFill = false) {
		const { error } = await authClient.signIn.passkey({ autoFill });
		if (error) {
			// The autofill request is cancelled whenever another passkey request starts,
			// or the user dismisses the prompt; neither needs a message.
			if (!('code' in error && error.code === 'AUTH_CANCELLED')) {
				passkeyMessage = error.message ?? 'Passkey sign-in failed.';
			}
			return;
		}
		await goto(resolve('/demo/better-auth'), { invalidateAll: true });
	}

	// Offer passkeys in the browser's autofill for the email field (conditional UI).
	onMount(() => {
		if (typeof PublicKeyCredential === 'undefined') return;
		void PublicKeyCredential.isConditionalMediationAvailable?.().then((available) => {
			if (available) void signInWithPasskey(true);
		});
	});
</script>

<h1>Login</h1>
<form method="post" action="?/signInEmail" use:enhance>
	<label>
		Email
		<input type="email" name="email" autocomplete="username webauthn" />
	</label>
	<label>
		Password
		<input type="password" name="password" autocomplete="current-password webauthn" />
	</label>
	<label>
		Name (for registration)
		<input name="name" />
	</label>
	<button>Login</button>
	<button formaction="?/signUpEmail">Register</button>
</form>
<p style="color: red">{form?.message ?? ''}</p>

<button type="button" onclick={() => signInWithPasskey()}>Sign in with passkey</button>
<p style="color: red" aria-live="polite">{passkeyMessage}</p>
