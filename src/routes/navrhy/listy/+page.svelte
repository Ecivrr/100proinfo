<script lang="ts">
	import Legal from '#lib/components/navrhy/Legal.svelte';
	import type { Choice, createPiles } from '#lib/components/navrhy/paper-piles.ts';
	import { QUESTIONS } from '#lib/components/navrhy/questions.ts';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { VOTE_RESULTS } from '#lib/vote-results.ts';
	import { resolve } from '$app/paths';
	import type { Attachment } from 'svelte/attachments';
	import { prefersReducedMotion } from 'svelte/motion';

	const CHOICES: { id: Choice; button: string; label: string; said: string }[] = [
		{ id: 'pro', button: 'Pro', label: 'pro', said: 'Hlasovali jste pro' },
		{ id: 'proti', button: 'Proti', label: 'proti', said: 'Hlasovali jste proti' },
		{ id: 'zdrzel', button: 'Zdržet se', label: 'zdrželo se', said: 'Zdrželi jste se' }
	];

	let current = $state(0);
	let choice = $state<Choice | null>(null);
	let sent = $state(false);
	let flat = $state(false); // no WebGL, show the page without the paper
	let piles: ReturnType<typeof createPiles> | undefined;

	const vote = $derived(SAMPLE_VOTES[current]);
	const result = $derived(VOTE_RESULTS[vote.pspUrl]);
	const company = $derived.by(() => {
		if (!choice) return '';
		const n = result[choice];
		const said = CHOICES.find((c) => c.id === choice)?.said;
		if (n === 0) return `${said}. Z poslanců to neudělal nikdo.`;
		return `${said}, stejně jako ${n} ${n === 1 ? 'poslanec' : n < 5 ? 'poslanci' : 'poslanců'}.`;
	});

	// three.js is loaded only here and only in the browser. Without WebGL the numbers still work.
	const paper: Attachment<HTMLCanvasElement> = (canvas) => {
		let gone = false;
		import('#lib/components/navrhy/paper-piles.ts')
			.then((module) => {
				if (gone) return;
				piles = module.createPiles(canvas, () => prefersReducedMotion.current);
				if (choice) piles.vote(choice, result);
			})
			.catch(() => (flat = true));
		return () => {
			gone = true;
			piles?.dispose();
			piles = undefined;
		};
	};

	function cast(next: Choice) {
		choice = next;
		piles?.vote(next, result);
	}

	function another() {
		current = (current + 1) % SAMPLE_VOTES.length;
		choice = null;
		piles?.reset();
	}
</script>

<svelte:head>
	<title>Návrh 6: listy · 100proinfo.cz</title>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Familjen+Grotesk:wght@400..700&display=swap"
	/>
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
</svelte:head>

<div class="listy">
	<main>
		<section class="table">
			<div class="top">
				<a class="logo" href={resolve('/navrhy')}>100proinfo.cz</a>
				<h1>{QUESTIONS[current]}</h1>
				<div class="say" aria-live="polite">
					{#if choice}
						<p>{company} Návrh {result.passed ? 'prošel' : 'neprošel'}.</p>
						<p class="next">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
							<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
								Najít svého poslance
							</a>
							<button type="button" onclick={another}>Další hlasování</button>
						</p>
					{:else}
						<p>Jak byste hlasovali vy? Pak uvidíte, jak rozhodla Sněmovna {vote.date}.</p>
					{/if}
				</div>
			</div>

			<canvas hidden={flat} {@attach paper} aria-hidden="true"></canvas>

			<div class="columns">
				{#each CHOICES as c (c.id)}
					{#if choice}
						<p class={{ mine: choice === c.id }}><strong>{result[c.id]}</strong> {c.label}</p>
					{:else}
						<button type="button" onclick={() => cast(c.id)}>{c.button}</button>
					{/if}
				{/each}
				{#if choice}
					<p><strong>{result.nehlasovalo}</strong> nehlasovalo</p>
				{:else}
					<p><strong>200</strong> poslanců</p>
				{/if}
			</div>
		</section>

		<section class="join">
			<h2>Další vám pošleme e-mailem.</h2>
			<div>
				<p>
					Vyberete si, co vás zajímá, a my pohlídáme, jak se o tom hlasuje. Jedno téma je zdarma,
					všechna za 100 Kč měsíčně.
				</p>
				<form
					onsubmit={(e) => {
						e.preventDefault();
						sent = true;
					}}
				>
					<label for="email">Váš e-mail</label>
					<div class="line">
						<input id="email" name="email" type="email" required autocomplete="email" />
						<button>Vybrat témata</button>
					</div>
					<p class="note" aria-live="polite">
						{sent ? 'Tohle je jen návrh vzhledu, nic jsme neodeslali.' : ''}
					</p>
				</form>
			</div>
		</section>
	</main>

	<footer><Legal /></footer>
</div>

<style>
	.listy {
		--desk: #d3deda;
		--sage: #9ab0aa;
		--ink: #391b17;
		--soft: #5f3f38;
		--yours: #9d3f0d;
		--side: clamp(24px, 3.6vw, 80px);
		overflow-x: clip;
		background: var(--desk);
		color: var(--ink);
		font-family: 'Familjen Grotesk', sans-serif;
		font-size: 20px;
		line-height: 1.5;
	}
	p,
	h1,
	h2 {
		margin: 0;
		color: inherit;
	}
	h1,
	h2 {
		font-family: 'Familjen Grotesk', sans-serif;
		font-weight: 600;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	.logo {
		display: inline-block;
		color: var(--ink);
		font:
			400 clamp(29px, 8vw, 34px) / 1.2 'Monoton',
			sans-serif;
		text-decoration: none;
	}

	.table {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
	}
	.top {
		position: relative;
		z-index: 1;
		padding: 28px var(--side) 0;
	}
	h1 {
		max-width: 19ch;
		margin: 40px 0 20px;
		font-size: clamp(34px, 9.4vw, 44px);
		line-height: 1.06;
	}
	.say {
		min-height: 128px;
		max-width: 46ch;
		color: var(--soft);
	}
	.next {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 28px;
		margin-top: 12px;
	}
	.next a,
	.next button {
		padding: 4px 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;
	}
	canvas {
		display: block;
		flex: 1 1 300px;
		width: 100%;
		height: 300px;
		min-height: 300px;
	}
	canvas[hidden] {
		display: none;
	}

	/* Each column stands exactly under its pile. */
	.columns {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		align-items: center;
		min-height: 104px;
		padding-bottom: 28px;
		text-align: center;
	}
	.columns p {
		font-size: clamp(14px, 3.7vw, 20px);
		line-height: 1.2;
	}
	.columns strong {
		display: block;
		color: inherit;
		font-size: clamp(34px, 9vw, 56px);
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.03em;
	}
	.columns .mine {
		color: var(--yours);
		font-weight: 600;
	}
	.columns button {
		justify-self: center;
		width: min(100% - 10px, 220px);
		min-height: 60px;
		padding: 10px 4px;
		border: 0;
		border-radius: 8px;
		background: var(--ink);
		color: #fff;
		font:
			600 clamp(16px, 4.2vw, 21px) / 1.1 'Familjen Grotesk',
			sans-serif;
		cursor: pointer;
	}
	.columns button:hover,
	.line button:hover {
		background: var(--yours);
	}
	.listy :focus-visible {
		outline: 3px solid var(--yours);
		outline-offset: 3px;
	}

	.join {
		display: grid;
		gap: 32px;
		padding: clamp(80px, 14vh, 140px) var(--side);
		background: var(--sage);
	}
	h2 {
		max-width: 12ch;
		font-size: clamp(38px, 5.4vw, 80px);
		line-height: 1.02;
	}
	.join p {
		max-width: 44ch;
	}
	form {
		margin-top: 36px;
	}
	label {
		display: block;
		margin-bottom: 8px;
		font-weight: 600;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.line input {
		flex: 1 1 240px;
		width: auto;
		min-width: 0;
		padding: 15px 18px;
		border: 0;
		border-radius: 8px;
		background: #fff;
		color: var(--ink);
		font-size: 20px;
		line-height: 1.4;
	}
	.line button {
		padding: 15px 28px;
		border: 0;
		border-radius: 8px;
		background: var(--ink);
		color: #fff;
		font:
			600 20px/1.4 'Familjen Grotesk',
			sans-serif;
		cursor: pointer;
	}
	.note {
		min-height: 1.5em;
		margin-top: 12px;
	}
	footer {
		padding: 60px var(--side) 72px;
		background: var(--ink);
		color: #c6d2ce;
	}

	/* On a laptop the piles share the whole screen with the question; the tall deck is on the right. */
	@media (min-width: 900px) {
		.table {
			justify-content: space-between;
			min-height: max(100svh, 640px);
		}
		h1 {
			margin-top: clamp(28px, 6vh, 72px);
			font-size: clamp(44px, 4.5vw, 88px);
			line-height: 1.02;
		}
		.say {
			min-height: 0;
			font-size: 22px;
		}
		canvas {
			position: absolute;
			inset: 0 0 112px;
			height: calc(100% - 112px);
		}
		.columns {
			height: 124px;
		}
		.join {
			grid-template-columns: 1fr 1fr;
			gap: 64px;
		}
	}
</style>
