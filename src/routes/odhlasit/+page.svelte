<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let submitting = $state(false);

	const done = $derived(form && 'done' in form ? form.done : null);
	const error = $derived(form && 'error' in form ? form.error : null);
</script>

<svelte:head>
	<title>Odhlásit odběr · 100 pro info</title>
</svelte:head>

<section class="card">
	<span class="label">Odhlášení</span>

	{#if done === true}
		<h1>Odhlášeno</h1>
		<p>Hotovo. Vaše údaje jsme smazali.</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{:else if done === false}
		<h1>Odhlásit odběr</h1>
		<p>Tento odkaz už neplatí, nebo jste odhlášeni.</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{:else if !data.hasToken}
		<h1>Odkaz nefunguje</h1>
		<p>Odkaz nefunguje. Použijte prosím odkaz z posledního e-mailu.</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{:else}
		<h1>Odhlásit odběr</h1>
		<p>Odhlášením smažeme váš e-mail i všechny vaše volby.</p>
		{#if error}
			<p class="error" role="alert">{error}</p>
		{/if}
		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
		>
			<input type="hidden" name="token" value={data.token} />
			<button class="btn btn-primary" disabled={submitting}>Odhlásit a smazat údaje</button>
		</form>
	{/if}
</section>

<style>
	.error {
		color: var(--error);
		font-weight: 600;
	}
</style>
