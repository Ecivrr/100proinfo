<script lang="ts">
	import '#lib/styles/tokens.css';
	import '#lib/styles/global.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>100 pro info</title>
</svelte:head>

<div class="page">
	<header class="site-header">
		<div class="inner">
			<a class="brand" href={resolve('/')} aria-label="100 pro info, úvodní stránka">
				<span class="chip">100</span>
				<span class="name">PRO INFO</span>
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
		background: var(--ink);
		padding: 14px 16px;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		text-decoration: none;
	}

	.chip {
		background: var(--acc-soft);
		color: var(--ink-strong);
		font-family: var(--display);
		font-size: 22px;
		line-height: 1;
		padding: 4px 8px;
	}

	.name {
		color: var(--white);
		font-family: var(--mono);
		font-weight: 600;
		font-size: 15px;
		letter-spacing: 1.2px;
	}

	main {
		flex: 1;
		width: 100%;
		max-width: 720px;
		margin: 0 auto;
		padding: 32px 16px 48px;
	}

	.site-footer {
		background: var(--ink);
		color: var(--line);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 1.6;
		padding: 24px 16px;
	}

	.site-footer p {
		margin: 0 0 8px;
	}

	.site-footer a {
		color: inherit;
	}
</style>
