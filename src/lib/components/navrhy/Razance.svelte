<script lang="ts">
	import Icon from '#lib/components/navrhy/Icon.svelte';
	import Legal from '#lib/components/navrhy/Legal.svelte';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS } from '#lib/topics.ts';
	import { resolve } from '$app/paths';

	let { title, gruvbox = false }: { title: string; gruvbox?: boolean } = $props();

	let selected = $state<string[]>([]);
	let plan = $state<'zdarma' | 'stovka'>('stovka');
	let sent = $state(false);

	const vote = SAMPLE_VOTES[0];
	const all = $derived(selected.length === TOPICS.length);
</script>

<svelte:head>
	<title>{title} · 100proinfo.cz</title>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Special+Gothic+Expanded+One&display=swap"
	/>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Finlandica+Text:wght@400..700&display=swap"
	/>
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
</svelte:head>

<div class={['razance', { gruvbox }]}>
	<header class="wrap">
		<a class="logo" href={resolve('/navrhy')}>100proinfo.cz</a>
	</header>

	<main>
		<section class="hero wrap">
			<h1>Předplatné, které vám opravdu něco pošle.</h1>
			<div class="side">
				<p>Za stovku měsíčně zjistíte, jak poslanci hlasují. Ne, co slibují.</p>
				<a class="cta" href="#temata">Chci to vědět <Icon name="arrow" /></a>
			</div>
		</section>

		<section class="proof">
			<div class="wrap">
				<p class="when">{vote.date}</p>
				<h2>Zrušení poplatků za ČT a ČRo</h2>
				<p class="sum">{vote.summary}</p>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
				<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
					Kdo byl pro a kdo proti <Icon name="external" />
				</a>
			</div>
		</section>

		<section id="temata" class="topics wrap">
			<div class="head">
				<h2>O co vám jde?</h2>
				<button
					type="button"
					class="all"
					onclick={() => (selected = all ? [] : TOPICS.map((t) => t.slug))}
				>
					{all ? 'Zrušit výběr' : 'Vybrat všechno'}
				</button>
			</div>
			<div class="grid">
				{#each TOPICS as topic (topic.slug)}
					<label title={topic.help}>
						<input type="checkbox" value={topic.slug} bind:group={selected} />
						<span>{topic.label}</span>
						<i><Icon name="check" /></i>
					</label>
				{/each}
			</div>
		</section>

		<section class="plans">
			<label class="free">
				<input type="radio" value="zdarma" bind:group={plan} />
				<span class="price">0 Kč</span>
				<span class="what">Jedno téma. Jednou měsíčně. Na zkoušku stačí.</span>
				<span class="pick">{plan === 'zdarma' ? 'Vybráno' : 'Vybrat'}</span>
			</label>
			<label class="paid">
				<input type="radio" value="stovka" bind:group={plan} />
				<span class="price">100 Kč</span>
				<span class="what">Všechna témata. Vaše strany. Sliby proti hlasování. Každý měsíc.</span>
				<span class="pick">{plan === 'stovka' ? 'Vybráno' : 'Vybrat'}</span>
			</label>
		</section>

		<section class="join wrap">
			<h2>Kam to poslat?</h2>
			<form
				onsubmit={(e) => {
					e.preventDefault();
					sent = true;
				}}
			>
				<label>
					<span>E-mail</span>
					<input type="email" name="email" required autocomplete="email" />
				</label>
				<button class="cta">Pokračovat <Icon name="arrow" /></button>
			</form>
			<p aria-live="polite">
				{sent
					? 'Tohle je jen návrh vzhledu, nic jsme neodeslali.'
					: 'Zrušíte to kdykoli. Jedním kliknutím, bez vysvětlování.'}
			</p>
		</section>
	</main>

	<footer><div class="wrap"><Legal /></div></footer>
</div>

<style>
	.razance {
		--pink: #ffb9d3;
		--red: #d4001f;
		--ink: #2b0012;
		--white: #fff;
		--hover: #ffe6ef;
		--cut: clamp(36px, 7vw, 110px);
		min-height: 100vh;
		--edge: max(clamp(20px, 5vw, 64px), calc((100vw - 1280px) / 2 + 64px));
		overflow-x: clip;
		background: var(--pink);
		color: var(--ink);
		font-family: 'Finlandica Text', sans-serif;
		font-size: 20px;
		line-height: 1.55;
	}
	/* Gruvbox light: bg0_s, faded orange, fg0, bg0, bg1 */
	.gruvbox {
		--pink: #f2e5bc;
		--red: #af3a03;
		--ink: #282828;
		--white: #fbf1c7;
		--hover: #ebdbb2;
	}
	.wrap {
		max-width: 1280px;
		margin: 0 auto;
		padding-inline: clamp(20px, 5vw, 64px);
	}
	header {
		padding-top: 28px;
	}
	.logo {
		color: var(--red);
		font:
			400 clamp(29px, 8.4vw, 46px) / 1.2 'Monoton',
			sans-serif;
		text-decoration: none;
	}
	h1,
	h2 {
		margin: 0;
		color: inherit;
		font-family: 'Special Gothic Expanded One', sans-serif;
		font-weight: 400;
		letter-spacing: -0.015em;
	}
	h1 {
		font-size: clamp(35px, 8.1vw, 118px);
		line-height: 1;
		text-wrap: balance;
	}
	h2 {
		font-size: clamp(30px, 5.2vw, 66px);
		line-height: 1.06;
	}
	p {
		margin: 0;
	}

	.hero {
		padding-block: clamp(64px, 11vh, 120px) clamp(80px, 13vh, 140px);
	}
	.side {
		display: grid;
		justify-items: start;
		gap: 36px;
		max-width: 480px;
		margin: clamp(44px, 7vh, 76px) 0 0 auto;
		font-size: clamp(21px, 2.3vw, 27px);
		line-height: 1.4;
	}
	.cta {
		display: inline-flex;
		align-items: center;
		gap: 14px;
		padding: 21px 32px;
		border: 0;
		border-radius: 0;
		background: var(--ink);
		color: var(--white);
		font:
			400 19px/1.2 'Special Gothic Expanded One',
			sans-serif;
		text-decoration: none;
		cursor: pointer;
	}
	.cta:hover {
		background: var(--red);
	}

	/* The page is cut, not rounded. */
	.proof {
		padding-block: calc(var(--cut) + 70px);
		background: var(--red);
		color: var(--white);
		clip-path: polygon(0 var(--cut), 100% 0, 100% calc(100% - var(--cut)), 0 100%);
	}
	.when {
		font-size: 22px;
	}
	.proof h2 {
		max-width: 19ch;
		margin: 20px 0 40px;
	}
	.sum {
		max-width: 46ch;
		margin-bottom: 40px;
		font-size: clamp(20px, 2vw, 24px);
	}
	.proof a {
		color: var(--white);
		font-size: 21px;
		font-weight: 700;
		text-underline-offset: 6px;
	}

	.topics {
		padding-block: clamp(90px, 14vh, 150px);
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 52px;
	}
	.all {
		padding: 6px 0;
		border: 0;
		border-bottom: 3px solid var(--ink);
		border-radius: 0;
		background: none;
		color: var(--ink);
		font-weight: 700;
		cursor: pointer;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 10px;
	}
	.grid label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		min-height: 84px;
		padding: 18px 24px;
		background: var(--white);
		font-size: 21px;
		font-weight: 600;
		line-height: 1.25;
		cursor: pointer;
	}
	.grid label:hover {
		background: var(--hover);
	}
	.grid label:has(:checked) {
		background: var(--ink);
		color: var(--white);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 26px), calc(100% - 26px) 100%, 0 100%);
	}
	.grid i {
		visibility: hidden;
	}
	.grid label:has(:checked) i {
		visibility: visible;
	}
	.grid input,
	.plans input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	label:has(:focus-visible),
	.razance :focus-visible {
		outline: 4px solid var(--ink);
		outline-offset: 3px;
	}

	.plans {
		display: grid;
		grid-template-columns: 2fr 3fr;
		background: var(--white);
	}
	.plans label {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: clamp(48px, 8vw, 110px) clamp(20px, 5vw, 64px) clamp(48px, 8vw, 110px) var(--edge);
		cursor: pointer;
	}
	.paid {
		background: var(--red);
		color: var(--white);
		clip-path: polygon(var(--cut) 0, 100% 0, 100% 100%, 0 100%);
	}
	.plans .paid {
		padding-left: calc(var(--cut) + 40px);
	}
	.price {
		font:
			400 clamp(46px, 8.6vw, 128px) / 1 'Special Gothic Expanded One',
			sans-serif;
		letter-spacing: -0.03em;
		white-space: nowrap;
	}
	.what {
		max-width: 24ch;
		margin: 30px 0 44px;
		font-size: clamp(20px, 2.2vw, 26px);
		line-height: 1.4;
	}
	.pick {
		margin-top: auto;
		padding: 15px 26px;
		box-shadow: inset 0 0 0 3px currentColor;
		font-weight: 700;
	}
	.free:has(:checked) .pick {
		background: var(--ink);
		color: var(--white);
		box-shadow: none;
	}
	.paid:has(:checked) .pick {
		background: var(--white);
		color: var(--red);
		box-shadow: none;
	}

	.join {
		padding-block: clamp(100px, 16vh, 170px);
	}
	form {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 14px;
		margin: 48px 0 28px;
	}
	form label {
		flex: 1 1 320px;
		max-width: 620px;
	}
	form span {
		display: block;
		margin-bottom: 8px;
		font-weight: 700;
	}
	form input {
		padding: 19px 22px;
		border: 0;
		border-radius: 0;
		background: var(--white);
		color: var(--ink);
		line-height: 1.25;
	}
	footer {
		padding-block: 76px;
		background: var(--ink);
		color: var(--pink);
	}
	@media (max-width: 720px) {
		.plans {
			grid-template-columns: 1fr;
		}
		.plans .paid {
			padding-top: calc(var(--cut) + 56px);
			padding-left: clamp(20px, 5vw, 64px);
			clip-path: polygon(0 var(--cut), 100% 0, 100% 100%, 0 100%);
		}
	}
</style>
