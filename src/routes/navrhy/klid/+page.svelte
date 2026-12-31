<script lang="ts">
	import Icon from '#lib/components/navrhy/Icon.svelte';
	import Legal from '#lib/components/navrhy/Legal.svelte';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS } from '#lib/topics.ts';
	import { resolve } from '$app/paths';

	let selected = $state<string[]>([]);
	let plan = $state<'zdarma' | 'stovka'>('zdarma');
	let sent = $state(false);

	const vote = SAMPLE_VOTES[0];
	const count = $derived(selected.length);
	const countText = $derived(
		count === 0
			? 'Zatím nic. Klepněte na to, co vás zajímá.'
			: count === 1
				? 'Vybrali jste 1 téma.'
				: count < 5
					? `Vybrali jste ${count} témata.`
					: `Vybrali jste ${count} témat.`
	);
</script>

<svelte:head>
	<title>Návrh 1: klid · 100proinfo.cz</title>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Petrona:wght@400..600&display=swap"
	/>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Commissioner:wght@400..600&display=swap"
	/>
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
</svelte:head>

<div class="klid">
	<header>
		<a class="logo" href={resolve('/navrhy')}>100proinfo.cz</a>
	</header>

	<main>
		<section class="hero">
			<h1>Víte, jak hlasuje váš poslanec?</h1>
			<p class="lead">Napíšeme vám to. Krátce, srozumitelně a&nbsp;s&nbsp;odkazem na zdroj.</p>
			<a class="cta" href="#temata">Vybrat témata</a>
		</section>

		<section class="letter-wrap" aria-label="Ukázka e-mailu">
			<article class="letter">
				<p class="from"><Icon name="mail" /> Ukázka z vašeho e-mailu</p>
				<h2>Zrušení poplatků za ČT a ČRo</h2>
				<p>{vote.summary}</p>
				<p class="source">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
					<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
						Jak to dopadlo, na psp.cz
					</a>
					<span>{vote.date}</span>
				</p>
			</article>
		</section>

		<section id="temata" class="topics">
			<h2>Co vás zajímá?</h2>
			<div class="words">
				{#each TOPICS as topic (topic.slug)}
					<label title={topic.help}>
						<input type="checkbox" value={topic.slug} bind:group={selected} />
						<span>{topic.label}</span>
					</label>
				{/each}
			</div>
			<p class="count" aria-live="polite">{countText}</p>
		</section>

		<section class="plans">
			<h2>Kolik toho chcete vědět?</h2>
			<div class="pair">
				<label>
					<input type="radio" value="zdarma" bind:group={plan} />
					<span class="name">Zdarma</span>
					<span class="what">Jedno téma, jeden e-mail měsíčně.</span>
					<span class="mark"><Icon name="check" /> Vybráno</span>
				</label>
				<label>
					<input type="radio" value="stovka" bind:group={plan} />
					<span class="name">100 Kč měsíčně</span>
					<span class="what">
						Všechna témata. Strany, které si vyberete. A jestli plní, co slíbily.
					</span>
					<span class="mark"><Icon name="check" /> Vybráno</span>
				</label>
			</div>
			{#if plan === 'zdarma' && count > 1}
				<p class="hint">Zdarma máte jedno téma. Které to bude, si zvolíte v dalším kroku.</p>
			{/if}
		</section>

		<section class="join">
			<h2>Kam vám máme psát?</h2>
			<form
				onsubmit={(e) => {
					e.preventDefault();
					sent = true;
				}}
			>
				<label class="field">
					<span>Váš e-mail</span>
					<input type="email" name="email" required autocomplete="email" />
				</label>
				<button class="cta">Pokračovat</button>
			</form>
			<p class="hint" aria-live="polite">
				{sent
					? 'Tohle je jen návrh vzhledu, nic jsme neodeslali.'
					: 'Odhlásíte se kdykoli jedním kliknutím.'}
			</p>
		</section>
	</main>

	<footer><Legal /></footer>
</div>

<style>
	.klid {
		--sky: #e3edf3;
		--sheet: #fbfdfe;
		--ink: #143440;
		--soft: #48636e;
		--mark: #ffd98c;
		--line: #b9cdd7;
		min-height: 100vh;
		background: var(--sky);
		color: var(--ink);
		font-family: 'Commissioner', sans-serif;
		font-size: 19px;
		line-height: 1.7;
	}
	header,
	main > section,
	footer {
		max-width: 1040px;
		margin: 0 auto;
		padding-inline: clamp(24px, 6vw, 48px);
	}
	header {
		padding-top: 36px;
	}
	.logo {
		color: var(--ink);
		font:
			400 clamp(28px, 8vw, 34px) / 1.2 'Monoton',
			sans-serif;
		text-decoration: none;
	}
	h1,
	h2 {
		margin: 0;
		color: var(--ink);
		font-family: 'Petrona', serif;
		font-weight: 500;
		letter-spacing: -0.01em;
	}
	h1 {
		max-width: 13ch;
		font-size: clamp(46px, 9.5vw, 92px);
		line-height: 1.04;
	}
	h2 {
		font-size: clamp(32px, 5vw, 46px);
		line-height: 1.15;
	}
	p {
		margin: 0;
	}

	.hero {
		padding-block: clamp(80px, 15vh, 150px) clamp(80px, 14vh, 140px);
	}
	.lead {
		max-width: 30ch;
		margin: 32px 0 44px;
		color: var(--soft);
		font-size: clamp(20px, 2.6vw, 25px);
		line-height: 1.5;
	}
	.cta {
		display: inline-block;
		padding: 17px 34px;
		border: 0;
		border-radius: 14px;
		background: var(--ink);
		color: var(--sheet);
		font:
			500 19px/1.3 'Commissioner',
			sans-serif;
		text-decoration: none;
		cursor: pointer;
	}
	.cta:hover {
		background: #24505f;
	}

	/* One sheet of paper, the thing you actually get. */
	.letter {
		max-width: 700px;
		margin-left: auto;
		padding: clamp(32px, 7vw, 68px);
		border-radius: 6px;
		background: var(--sheet);
		box-shadow: 0 30px 70px -40px rgb(20 52 64 / 0.45);
	}
	.letter h2 {
		margin: 22px 0 24px;
		font-size: clamp(27px, 4vw, 36px);
	}
	.from {
		color: var(--soft);
		font-size: 17px;
	}
	.source {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 24px;
		margin-top: 32px;
		color: var(--soft);
	}
	.source a {
		color: var(--ink);
	}

	/* Topics are words you mark with a highlighter, not a wall of boxes. */
	.topics {
		padding-top: clamp(120px, 20vh, 190px);
	}
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 14px 36px;
		margin: 48px 0 44px;
	}
	.words label {
		cursor: pointer;
	}
	.words span {
		padding: 3px 8px;
		margin-inline: -8px;
		background: linear-gradient(var(--mark), var(--mark)) left 62% / 0 78% no-repeat;
		color: var(--soft);
		font:
			400 clamp(23px, 3.4vw, 31px) / 1.5 'Petrona',
			serif;
		transition:
			background-size 0.3s ease-out,
			color 0.2s;
	}
	.words label:hover span {
		color: var(--ink);
	}
	.words input:checked + span {
		background-size: 100% 78%;
		color: var(--ink);
	}
	.words input,
	.pair input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	.words input:focus-visible + span,
	.pair label:has(:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.count,
	.hint {
		color: var(--soft);
	}

	.plans,
	.join {
		padding-top: clamp(120px, 20vh, 190px);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 24px;
		margin: 48px 0 28px;
	}
	.pair label {
		display: flex;
		flex-direction: column;
		padding: 36px;
		border-radius: 14px;
		box-shadow: inset 0 0 0 1.5px var(--line);
		cursor: pointer;
		transition: background-color 0.2s;
	}
	.pair label:has(:checked) {
		background: var(--sheet);
		box-shadow: inset 0 0 0 2px var(--ink);
	}
	.name {
		font:
			500 32px/1.2 'Petrona',
			serif;
	}
	.what {
		max-width: 30ch;
		margin: 14px 0 28px;
		color: var(--soft);
	}
	.mark {
		margin-top: auto;
		font-weight: 500;
		visibility: hidden;
	}
	label:has(:checked) > .mark {
		visibility: visible;
	}

	form {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 20px;
		margin: 44px 0 24px;
	}
	.field {
		flex: 1 1 300px;
		max-width: 460px;
	}
	.field span {
		display: block;
		margin-bottom: 8px;
		color: var(--soft);
	}
	.field input {
		padding: 16px 20px;
		border: 1.5px solid #7d98a4;
		border-radius: 14px;
		background: var(--sheet);
		color: var(--ink);
		line-height: 1.35;
	}
	footer {
		margin-top: clamp(130px, 22vh, 210px);
		padding-block: 56px 72px;
		border-top: 1.5px solid var(--line);
		color: var(--soft);
	}
	@media (prefers-reduced-motion: reduce) {
		.words span {
			transition: none;
		}
	}
</style>
