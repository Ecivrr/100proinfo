<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { authClient } from '#lib/auth-client.ts';
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();

	let passkeyName = $state('');
	let busy = $state(false);
	let message = $state('');

	async function addPasskey() {
		busy = true;
		message = '';
		const { error } = await authClient.passkey.addPasskey({
			name: passkeyName.trim() || undefined
		});
		busy = false;
		if (error) {
			message =
				'code' in error && error.code === 'AUTH_CANCELLED'
					? 'Passkey creation was cancelled.'
					: (error.message ?? 'Could not add passkey.');
			return;
		}
		passkeyName = '';
		message = 'Passkey added.';
		await invalidateAll();
	}

	async function deletePasskey(id: string) {
		busy = true;
		message = '';
		const { error } = await authClient.passkey.deletePasskey({ id });
		busy = false;
		if (error) {
			message = error.message ?? 'Could not delete passkey.';
			return;
		}
		await invalidateAll();
	}
</script>

<h1>Hi, {data.user.name}!</h1>
<p>Your user ID is {data.user.id}.</p>
<form method="post" action="?/signOut" use:enhance>
	<button>Sign out</button>
</form>

<h2>Passkeys</h2>
{#if data.passkeys.length > 0}
	<ul>
		{#each data.passkeys as passkey (passkey.id)}
			<li>
				{passkey.label}
				{#if passkey.createdAt}
					<small>(added {new Date(passkey.createdAt).toLocaleDateString()})</small>
				{/if}
				<button type="button" disabled={busy} onclick={() => deletePasskey(passkey.id)}>
					Delete
				</button>
			</li>
		{/each}
	</ul>
{:else}
	<p>No passkeys yet.</p>
{/if}

<label>
	Name (optional)
	<input bind:value={passkeyName} placeholder="e.g. MacBook" />
</label>
<button type="button" disabled={busy} onclick={addPasskey}>Add passkey</button>
<p aria-live="polite">{message}</p>
