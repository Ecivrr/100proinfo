<script lang="ts">
	import '#lib/styles/tokens.css';
	import '#lib/styles/global.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The design proposals bring their own header and footer.
	const bare = $derived(page.url.pathname.startsWith('/navrhy'));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>100 pro info</title>
</svelte:head>

{#if bare}
	{@render children()}
{:else}
	<div class="page">
		<header class="site-header">
			<div class="inner">
				<a class="brand" href={resolve('/')} aria-label="100 pro info, úvodní stránka">
					<span class="chip">100</span>
					<span class="name">pro info</span>
				</a>
			</div>
		</header>

		<main>
			{@render children()}
		</main>

		<footer class="site-footer">
			<div class="inner">
				<p>
					Nejsme politická strana a s žádnou nespolupracujeme. Tahle stránka je satirická reakce na
					fundraisingovou kampaň jedné z parlamentních stran.
				</p>
				<p>Data o hlasování: otevřená data Poslanecké sněmovny Parlamentu ČR (psp.cz).</p>
				<p>
					Provozovatel: {OPERATOR.name}, IČO {OPERATOR.ico}, {OPERATOR.address} ·
					<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>{#if OPERATOR.phone}
						<span class="sep">·</span><a href="tel:{OPERATOR.phone}">
							{phoneDisplay(OPERATOR.phone)}
						</a>{/if}
				</p>
				<p>
					<a href={resolve('/predplatne')}>Předplatné</a> ·
					<a href={resolve('/obchodni-podminky')}>Obchodní podmínky</a> ·
					<a href={resolve('/zasady-ochrany-osobnich-udaju')}>Zásady ochrany osobních údajů</a> ·
					<a href={resolve('/kontaktni-udaje')}>Kontaktní údaje</a>
				</p>
				<p>Vývojová verze, jen pro testování.</p>
			</div>
		</footer>
	</div>
{/if}

<style>
	.sep {
		margin: 0 0.35em;
	}
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background: var(--bg);
	}

	.inner {
		max-width: 720px;
		margin: 0 auto;
	}

	.site-header {
		padding: 24px 16px 0;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		border-radius: var(--r-pill);
		font-family: var(--display);
		font-size: 22px;
		line-height: 1;
		text-decoration: none;
	}

	.chip {
		padding: 9px 14px;
		border-radius: var(--r-pill);
		background: var(--acc);
		color: var(--on-acc);
	}

	.name {
		color: var(--ink-strong);
	}

	main {
		flex: 1;
		width: 100%;
		max-width: 752px;
		margin: 0 auto;
		padding: 32px 16px 64px;
	}

	.site-footer {
		padding: 36px 16px 28px;
		border-radius: var(--r-lg) var(--r-lg) 0 0;
		background: var(--ink);
		color: var(--line);
		font-size: 15px;
	}

	.site-footer p {
		margin: 0 0 10px;
	}

	.site-footer a {
		color: inherit;
	}
</style>
