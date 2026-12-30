<script lang="ts">
	import Icon from '#lib/components/navrhy/Icon.svelte';
	import Legal from '#lib/components/navrhy/Legal.svelte';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS } from '#lib/topics.ts';
	import { resolve } from '$app/paths';

	type Choice = 'pro' | 'proti' | 'zdrzel';

	// Same order as SAMPLE_VOTES. "Pro" always means what a yes meant in the Chamber.
	const QUESTIONS = [
		'Zamítnout hned v prvním čtení zákon, který ruší poplatky za ČT a ČRo?',
		'Schválit základní údaje státního rozpočtu na rok 2027?',
		'Přehlasovat veto prezidenta u zákona o státních zaměstnancích?',
		'Vyslovit vládě nedůvěru?'
	];
	const CHOICES: { id: Choice; label: string; past: string }[] = [
		{ id: 'pro', label: 'Pro', past: 'pro' },
		{ id: 'proti', label: 'Proti', past: 'proti' },
		{ id: 'zdrzel', label: 'Zdržet se', past: 'zdržet se' }
	];

	// 200 seats in seven rows around the speaker, more seats in the longer rows.
	const SEATS = [17, 21, 25, 29, 33, 36, 39].flatMap((n, row) => {
		const r = 128 + row * 41;
		return Array.from({ length: n }, (_, i) => {
			const a = Math.PI * (0.03 + (0.94 * i) / (n - 1));
			return { x: 400 - r * Math.cos(a), y: 400 - r * Math.sin(a) };
		});
	});

	let current = $state(0);
	let choice = $state<Choice | null>(null);
	let selected = $state<string[]>([]);
	let plan = $state<'zdarma' | 'stovka'>('stovka');
	let sent = $state(false);

	const vote = $derived(SAMPLE_VOTES[current]);
	const chosen = $derived(CHOICES.find((c) => c.id === choice));

	function next() {
		current = (current + 1) % SAMPLE_VOTES.length;
		choice = null;
	}
</script>

<svelte:head>
	<title>Návrh 3: hlasování · 100proinfo.cz</title>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Handjet:wght@400..700&display=swap"
	/>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Onest:wght@400..600&display=swap"
	/>
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
</svelte:head>

<div class="sal">
	<header>
		<a class="logo" href={resolve('/navrhy')}>100proinfo.cz</a>
	</header>

	<main>
		<section class="hero">
			<h1>Buďte na chvíli 201. poslanec.</h1>
			<p class="lead">Hlasujte o skutečném návrhu. Pak se podívejte, jak to dopadlo.</p>
		</section>

		<section class="chamber" aria-label="Hlasování">
			<svg class="seats" viewBox="0 0 800 440" aria-hidden="true">
				{#each SEATS as seat, i (i)}
					<circle cx={seat.x} cy={seat.y} r="9" />
				{/each}
				<circle class={['you', choice]} cx="400" cy="376" r="34" />
				<text x="400" y="386">{choice ? '201' : 'vy'}</text>
			</svg>

			<div class="ballot">
				<p class="meta">{vote.date}, hlasování č. {vote.number}</p>
				<h2>{QUESTIONS[current]}</h2>

				{#if chosen}
					<div class="after" aria-live="polite">
						<p>
							Vaše volba: <strong class={choice}>{chosen.past}</strong>. A váš poslanec?
						</p>
						<div class="row">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
							<a class="btn-main" href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
								Výsledek na psp.cz <Icon name="external" />
							</a>
							<button type="button" class="btn-quiet" onclick={next}>Další otázka</button>
						</div>
					</div>
				{:else}
					<div class="row votes">
						{#each CHOICES as c (c.id)}
							<button type="button" class={c.id} onclick={() => (choice = c.id)}>{c.label}</button>
						{/each}
					</div>
				{/if}
				<p class="private">Vaše volba zůstává jen ve vašem prohlížeči.</p>
			</div>
		</section>

		<section class="pitch">
			<h2>Skutečných hlasování jsou stovky. Pošleme vám jen ta vaše.</h2>
			<p class="lead">Vyberte, co vás zajímá. Zbytek pohlídáme.</p>

			<div class="lamps">
				{#each TOPICS as topic (topic.slug)}
					<label title={topic.help}>
						<input type="checkbox" value={topic.slug} bind:group={selected} />
						<i></i>
						<span>{topic.label}</span>
					</label>
				{/each}
			</div>
		</section>

		<section class="plans">
			<h2>Zdarma, nebo za stovku?</h2>
			<div class="pair">
				<label>
					<input type="radio" value="zdarma" bind:group={plan} />
					<span class="price">0 Kč</span>
					<i><Icon name="check" size="32px" /></i>
					<span>Jedno téma, jednou měsíčně.</span>
				</label>
				<label>
					<input type="radio" value="stovka" bind:group={plan} />
					<span class="price">100 Kč</span>
					<i><Icon name="check" size="32px" /></i>
					<span>Měsíčně. Všechna témata, vaše strany a jejich sliby.</span>
				</label>
			</div>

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
				<button class="btn-main">Pokračovat</button>
			</form>
			<p class="private" aria-live="polite">
				{sent
					? 'Tohle je jen návrh vzhledu, nic jsme neodeslali.'
					: 'Zrušíte to kdykoli jedním kliknutím.'}
			</p>
		</section>
	</main>

	<footer><Legal /></footer>
</div>

<style>
	.sal {
		--hall: #2a1430;
		--desk: #3c2143;
		--seat: #745a7b;
		--light: #fbeee6;
		--soft: #d3bfd3;
		--lamp: #ffb582;
		--pro: #7be0ae;
		--proti: #ff8d7e;
		--zdrzel: #f0cf6d;
		min-height: 100vh;
		overflow-x: clip;
		background: var(--hall);
		color: var(--light);
		font-family: 'Onest', sans-serif;
		font-size: 19px;
		line-height: 1.6;
	}
	header,
	main > section,
	footer {
		max-width: 1120px;
		margin: 0 auto;
		padding-inline: clamp(20px, 5vw, 48px);
	}
	header {
		padding-top: 32px;
		text-align: center;
	}
	.logo {
		color: var(--lamp);
		font:
			400 clamp(29px, 8vw, 40px) / 1.2 'Monoton',
			sans-serif;
		text-decoration: none;
	}
	h1,
	h2 {
		margin: 0;
		color: var(--light);
		font-family: 'Handjet', sans-serif;
		font-weight: 500;
	}
	h1 {
		font-size: clamp(56px, 10.5vw, 124px);
		line-height: 0.95;
	}
	h2 {
		font-size: clamp(40px, 6vw, 64px);
		line-height: 1.05;
	}
	p {
		margin: 0;
	}
	.lead {
		max-width: 34ch;
		color: var(--soft);
		font-size: clamp(20px, 2.4vw, 24px);
		line-height: 1.5;
	}

	.hero {
		padding-block: clamp(56px, 9vh, 90px) 20px;
		text-align: center;
	}
	.hero .lead {
		margin: 28px auto 0;
	}

	.seats {
		width: min(100%, 860px);
		margin: 0 auto;
	}
	.seats circle {
		fill: var(--seat);
	}
	.seats .you {
		fill: var(--lamp);
		transition: fill 0.25s;
	}
	.seats .pro {
		fill: var(--pro);
	}
	.seats .proti {
		fill: var(--proti);
	}
	.seats .zdrzel {
		fill: var(--zdrzel);
	}
	.seats text {
		fill: var(--hall);
		font:
			600 34px 'Handjet',
			sans-serif;
		text-anchor: middle;
	}

	.ballot {
		max-width: 860px;
		margin: 12px auto 0;
		padding: clamp(28px, 6vw, 60px);
		border-radius: 28px;
		background: var(--desk);
		text-align: center;
	}
	.meta,
	.private {
		color: var(--soft);
		font-size: 17px;
	}
	.ballot h2 {
		margin: 16px 0 40px;
		text-wrap: balance;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 14px;
	}
	.votes button {
		flex: 1 1 170px;
		padding: 20px 16px;
		border: 0;
		border-radius: 16px;
		color: var(--hall);
		font:
			600 34px/1.1 'Handjet',
			sans-serif;
		cursor: pointer;
	}
	.votes .pro {
		background: var(--pro);
	}
	.votes .proti {
		background: var(--proti);
	}
	.votes .zdrzel {
		background: var(--zdrzel);
	}
	.votes button:hover {
		filter: brightness(1.08);
	}
	.after p {
		margin-bottom: 26px;
		font-size: 22px;
	}
	.after strong {
		font-weight: 600;
	}
	strong.pro {
		color: var(--pro);
	}
	strong.proti {
		color: var(--proti);
	}
	strong.zdrzel {
		color: var(--zdrzel);
	}
	.btn-main,
	.btn-quiet {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 18px 28px;
		border: 0;
		border-radius: 16px;
		background: var(--lamp);
		color: var(--hall);
		font:
			600 19px/1.25 'Onest',
			sans-serif;
		text-decoration: none;
		cursor: pointer;
	}
	.btn-main:hover {
		background: #ffc79f;
	}
	.btn-quiet {
		background: none;
		box-shadow: inset 0 0 0 2px var(--seat);
		color: var(--light);
	}
	.btn-quiet:hover {
		box-shadow: inset 0 0 0 2px var(--soft);
	}
	.ballot .private {
		margin-top: 32px;
	}

	.pitch,
	.plans {
		padding-top: clamp(120px, 20vh, 190px);
	}
	.pitch h2 {
		max-width: 20ch;
		margin-bottom: 24px;
	}
	.lamps {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
		gap: 6px 40px;
		margin-top: 52px;
	}
	.lamps label {
		display: flex;
		align-items: center;
		gap: 18px;
		padding: 13px 0;
		color: var(--soft);
		font-size: 20px;
		line-height: 1.3;
		cursor: pointer;
	}
	.lamps i {
		flex: none;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: var(--seat);
		transition:
			background-color 0.2s,
			box-shadow 0.2s;
	}
	.lamps label:hover,
	.lamps label:has(:checked) {
		color: var(--light);
	}
	.lamps label:has(:checked) i {
		background: var(--lamp);
		box-shadow: 0 0 0 6px rgb(255 181 130 / 0.24);
	}
	.lamps input,
	.pair input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	label:has(:focus-visible),
	.sal :focus-visible {
		outline: 3px solid var(--light);
		outline-offset: 4px;
		border-radius: 12px;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 20px;
		margin: 48px 0 56px;
	}
	.pair label {
		display: grid;
		gap: 14px;
		align-content: start;
		position: relative;
		padding: 38px;
		border-radius: 28px;
		background: var(--desk);
		color: var(--soft);
		cursor: pointer;
	}
	.price {
		color: var(--light);
		font:
			500 clamp(64px, 9vw, 92px) / 0.9 'Handjet',
			sans-serif;
	}
	.pair i {
		position: absolute;
		top: 32px;
		right: 32px;
		visibility: hidden;
	}
	.pair label:has(:checked) i {
		visibility: visible;
	}
	.pair label:has(:checked),
	.pair label:has(:checked) .price {
		background: var(--lamp);
		color: var(--hall);
	}

	form {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 16px;
		margin-bottom: 22px;
	}
	.field {
		flex: 1 1 300px;
		max-width: 520px;
	}
	.field span {
		display: block;
		margin-bottom: 8px;
	}
	.field input {
		padding: 17px 20px;
		border: 0;
		border-radius: 16px;
		background: var(--light);
		color: var(--hall);
		line-height: 1.3;
	}
	footer {
		margin-top: clamp(120px, 20vh, 190px);
		padding-block: 56px 72px;
		border-top: 2px solid var(--desk);
		color: var(--soft);
	}
	@media (prefers-reduced-motion: reduce) {
		.seats .you,
		.lamps i {
			transition: none;
		}
	}
</style>
