<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import { PLANS } from '#lib/plans.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let submitting = $state(false);

	const submitOnLoad = (node: HTMLFormElement) => {
		// Wait a tick so use:enhance is in place first.
		void tick().then(() => node.requestSubmit());
	};

	// After the POST, the action result wins; until then show what the token lookup found.
	const result = $derived(form && 'result' in form ? form.result : null);
	const info = $derived(result ?? data.info);
	// 'already' covers a reload or a second click on the link: the outcome is the same.
	const confirmed = $derived(result?.state === 'valid' || info?.state === 'already' ? info : null);
	const error = $derived(
		form && 'error' in form ? form.error : 'error' in data ? data.error : null
	);
</script>

<svelte:head>
	<title>Potvrzení odběru · 100proinfo.cz</title>
</svelte:head>

<section class="card">
	<span class="label">Potvrzení odběru</span>

	{#if confirmed && 'email' in confirmed}
		<h1>Odběr je potvrzený</h1>
		<p>
			Přihlásili jsme <strong>{confirmed.email}</strong>, plán {PLANS[confirmed.plan].label}.
		</p>
		<p>
			Teď testujeme, jestli o přehled bude zájem. Až službu spustíme, napíšeme vám. Pokud ji
			nespustíme, vaše údaje do 30 dnů smažeme a dáme vám vědět.
		</p>
		<h2 class="next">Pošlete to dál</h2>
		<p>
			Znáte někoho, koho zajímá, jak hlasují poslanci? Pošlete mu odkaz na
			<a href={resolve('/')}>100 pro info</a>.
		</p>
		<p class="note">Odhlásit se můžete odkazem v e-mailu.</p>
	{:else if info?.state === 'valid'}
		<!-- Submits itself on load, so the click in the e-mail is the only one needed. -->
		<form
			method="POST"
			{@attach submitOnLoad}
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
		>
			<input type="hidden" name="token" value={data.token} />
			{#if error}
				<h1>Potvrzení se nepovedlo</h1>
				<p class="error" role="alert">{error}</p>
				<button class="btn btn-primary" disabled={submitting}>Zkusit znovu</button>
			{:else}
				<h1>Potvrzujeme odběr…</h1>
				<noscript>
					<button class="btn btn-primary">Potvrdit odběr</button>
				</noscript>
			{/if}
		</form>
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
	.next {
		margin-top: 44px;
	}
	.note {
		color: var(--muted);
		font-size: 18px;
		margin-bottom: 0;
	}
</style>
