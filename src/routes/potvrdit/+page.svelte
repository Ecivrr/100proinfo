<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { PLANS } from '#lib/plans.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let submitting = $state(false);

	// After the POST, the action result wins; until then show what the token lookup found.
	const result = $derived(form && 'result' in form ? form.result : null);
	const info = $derived(result ?? data.info);
	const justConfirmed = $derived(result?.state === 'valid');
	const error = $derived(
		form && 'error' in form ? form.error : 'error' in data ? data.error : null
	);
</script>

<svelte:head>
	<title>Potvrzení odběru · 100 pro info</title>
</svelte:head>

<section class="card">
	<span class="label">Potvrzení odběru</span>

	{#if justConfirmed && info?.state === 'valid'}
		<h1>Hotovo, jste přihlášeni</h1>
		<p>
			Odběr pro <strong>{info.email}</strong> (plán {PLANS[info.plan].label}) je potvrzený.
		</p>
		<p>
			Teď testujeme, jestli o přehled bude zájem. Až službu spustíme, napíšeme vám. Pokud ji
			nespustíme, vaše údaje do 30 dnů smažeme a dáme vám vědět.
		</p>
		<h2>Pošlete to dál</h2>
		<p>
			Znáte někoho, koho zajímá, jak hlasují poslanci? Pošlete mu odkaz na
			<a href={resolve('/')}>100 pro info</a>.
		</p>
		<p class="note">Odhlásit se můžete odkazem v e-mailu.</p>
	{:else if info?.state === 'valid'}
		<h1>Ještě jeden klik</h1>
		<p>
			Potvrďte prosím odběr pro <strong>{info.email}</strong> v plánu
			<strong>{PLANS[info.plan].label}</strong>.
		</p>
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
			<button class="btn btn-primary" disabled={submitting}>Potvrdit odběr</button>
		</form>
	{:else if info?.state === 'already'}
		<h1>Už hotovo</h1>
		<p>Odběr už je potvrzený.</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{:else if info?.state === 'expired'}
		<h1>Odkaz vypršel</h1>
		<p>Přihlaste se znovu, pošleme nový.</p>
		<p><a class="btn" href={resolve('/')}>Přihlásit se znovu</a></p>
	{:else if info?.state === 'invalid'}
		<h1>Odkaz nefunguje</h1>
		<p>Zkontrolujte, že jste odkaz z e-mailu zkopírovali celý, nebo se přihlaste znovu.</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{:else}
		<h1>Něco se pokazilo</h1>
		<p class="error" role="alert">{error ?? 'Neznámá chyba.'}</p>
		<p><a href={resolve('/')}>Zpět na úvod</a></p>
	{/if}
</section>

<style>
	.note {
		color: var(--muted);
		font-size: 14px;
		margin-bottom: 0;
	}

	.error {
		color: var(--error);
		font-weight: 600;
	}
</style>
