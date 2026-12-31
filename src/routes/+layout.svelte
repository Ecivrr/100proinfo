<script lang="ts">
	import '#lib/styles/tokens.css';
	import '#lib/styles/global.css';
	import '#lib/styles/proposals.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The design proposals bring their own header and footer.
	const bare = $derived(page.url.pathname.startsWith('/navrhy'));
	const home = $derived(page.url.pathname === '/');
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>100proinfo.cz</title>
</svelte:head>

{#if bare}
	<div class="proposals">{@render children()}</div>
{:else}
	<div class="page">
		<header class="column">
			<a class="logo" href={resolve('/')}>100proinfo.cz</a>
		</header>

		<main class={{ column: !home, sub: !home }}>
			{@render children()}
		</main>

		<footer>
			<div class="column legal">
				<div>
					<p>
						Nejsme politická strana a s žádnou nespolupracujeme. Tahle stránka je satirická reakce
						na fundraisingovou kampaň jedné z parlamentních stran.
					</p>
					<p>Data o hlasování: otevřená data Poslanecké sněmovny (psp.cz).</p>
				</div>
				<p>
					{OPERATOR.name}, IČO {OPERATOR.ico}<br />
					{OPERATOR.address}<br />
					<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a><br />
					<a href="tel:{OPERATOR.phone}">{phoneDisplay(OPERATOR.phone)}</a>
				</p>
				<p>
					<a href={resolve('/predplatne')}>Předplatné</a><br />
					<a href={resolve('/obchodni-podminky')}>Obchodní podmínky</a><br />
					<a href={resolve('/zasady-ochrany-osobnich-udaju')}>Ochrana osobních údajů</a><br />
					<a href={resolve('/kontaktni-udaje')}>Kontakt</a><br />
					Vývojová verze, jen pro testování.
				</p>
			</div>
		</footer>
	</div>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		overflow-x: clip;
	}
	header {
		width: 100%;
		padding-top: 28px;
	}
	.logo {
		color: var(--acc);
		font: 400 clamp(29px, 8.4vw, 46px) / 1.2 var(--logo);
		text-decoration: none;
	}
	main {
		flex: 1;
		width: 100%;
	}
	.sub {
		padding-block: clamp(36px, 7vh, 72px) clamp(72px, 12vh, 130px);
	}
	footer {
		padding-block: 76px;
		background: var(--ink);
		color: var(--bg);
	}
	.legal {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
		gap: 32px 56px;
		font-size: 16px;
		line-height: 1.7;
	}
	.legal p {
		max-width: 38ch;
		margin: 0;
	}
	.legal div p + p {
		margin-top: 16px;
	}
</style>
