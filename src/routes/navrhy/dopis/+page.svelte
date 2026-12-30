<script lang="ts">
	import Icon from '#lib/components/navrhy/Icon.svelte';
	import Legal from '#lib/components/navrhy/Legal.svelte';
	import { PARTIES } from '#lib/parties.ts';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS } from '#lib/topics.ts';
	import { resolve } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import { slide } from 'svelte/transition';

	const MAX_NAMES = 6;

	let selected = $state<string[]>([]);
	let parties = $state<string[]>([]);
	let plan = $state<'zdarma' | 'stovka'>('zdarma');
	let email = $state('');
	let error = $state<'topics' | 'empty' | 'invalid' | null>(null);
	let sent = $state(false);

	const chosen = $derived(TOPICS.filter((t) => selected.includes(t.slug)));
	// Zdarma covers one topic, so its e-mail only ever shows one.
	const included = $derived(plan === 'zdarma' ? chosen.slice(0, 1) : chosen);
	const voteFor = (slug: string) => SAMPLE_VOTES.find((v) => v.topic === slug);
	const items = $derived(
		included.flatMap((topic) => {
			const vote = voteFor(topic.slug);
			return vote ? [{ topic, vote }] : [];
		})
	);
	const rest = $derived(included.filter((t) => !voteFor(t.slug)));
	const left = $derived(chosen.length - included.length);
	const partyNames = $derived(PARTIES.filter((p) => parties.includes(p.slug)).map((p) => p.label));
	const subject = $derived(
		included.length === 0 ? 'Jak hlasovali o poplatcích za ČT a ČRo' : 'Vaše hlasování za říjen'
	);
	const ms = $derived(prefersReducedMotion.current ? 0 : 220);

	function topicCount(n: number, more = false) {
		if (n === 1) return more ? '1 další téma' : '1 téma';
		if (n < 5) return more ? `${n} další témata` : `${n} témata`;
		return more ? `${n} dalších témat` : `${n} témat`;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		sent = false;
		if (selected.length === 0) error = 'topics';
		else if (!email.trim()) error = 'empty';
		else if (!/^\S+@\S+\.\S+$/.test(email.trim())) error = 'invalid';
		else {
			error = null;
			sent = true;
		}
	}
</script>

<svelte:head>
	<title>Návrh 4: dopis · 100proinfo.cz</title>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Sofia+Sans:wght@400..800&display=swap"
	/>
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Sofia+Sans+Extra+Condensed:wght@700..900&display=swap"
	/>
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
</svelte:head>

{#snippet voteItem(vote: (typeof SAMPLE_VOTES)[number], full: boolean)}
	<h3>{vote.title}</h3>
	{#if full}<p>{vote.summary}</p>{/if}
	<p class="result">
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
		<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">Jak kdo hlasoval</a>, {vote.date}
	</p>
{/snippet}

{#snippet mail()}
	<div class="mail">
		<p class="sender"><strong>100proinfo.cz</strong> píše vám</p>
		<h2>{subject}</h2>

		{#if plan === 'stovka' && partyNames.length}
			<div class="item watch" transition:slide={{ duration: ms }}>
				<p>Zvlášť uvidíte:</p>
				<p class="yours">
					{#each partyNames as name (name)}<span>{name}</span>{/each}
				</p>
			</div>
		{/if}
		{#if included.length === 0}
			<div class="item">{@render voteItem(SAMPLE_VOTES[0], true)}</div>
		{/if}
		{#each items as { topic, vote } (topic.slug)}
			<div class="item" transition:slide={{ duration: ms }}>
				<p class="yours"><span>{topic.label}</span></p>
				{@render voteItem(vote, items.length < 3)}
			</div>
		{/each}
		{#if rest.length}
			<div class="item">
				<p class="yours">
					{#each rest.slice(0, MAX_NAMES) as topic (topic.slug)}<span>{topic.label}</span>{/each}
				</p>
				<p>
					{#if rest.length > MAX_NAMES}A {topicCount(rest.length - MAX_NAMES, true)}.{/if}
					{#if rest.length === 1}
						Hlídat budeme: {rest[0].help.charAt(0).toLowerCase() + rest[0].help.slice(1)}
					{/if}
					Hlasování do ukázky tu zatím nemáme.
				</p>
			</div>
		{/if}
		{#if left > 0}
			<p class="item">
				{topicCount(left, true)}
				se do verze zdarma nevejde.
				<button type="button" class="link" onclick={() => (plan = 'stovka')}>
					Přidat za 100 Kč měsíčně
				</button>
			</p>
		{/if}

		<p class="foot">
			{included.length === 0
				? 'Takhle e-mail vypadá. Jak budete vybírat témata, změní se na váš.'
				: 'Ukázka s hlasováními z října 2026.'}
		</p>
	</div>
{/snippet}

<div class="dopis">
	<div class="split">
		<main>
			<a class="logo" href={resolve('/navrhy')}>100proinfo.cz</a>

			<h1>Poslanci hlasovali. Napíšeme vám, jak.</h1>

			<form novalidate onsubmit={submit}>
				<fieldset>
					<legend>Vyberte, co vás zajímá</legend>
					<div class="topics">
						{#each TOPICS as topic (topic.slug)}
							<label title={topic.help}>
								<input
									type="checkbox"
									value={topic.slug}
									bind:group={selected}
									onchange={() => error === 'topics' && (error = null)}
								/>
								<span class="tick"><Icon name="check" size="18px" /></span>
								{topic.label}
							</label>
						{/each}
					</div>
					{#if error === 'topics'}
						<p class="error" role="alert">Nejdřív vyberte aspoň jedno téma.</p>
					{/if}
				</fieldset>

				<section class="inline-mail" aria-label="Ukázka e-mailu, který vám přijde">
					{@render mail()}
				</section>

				<fieldset>
					<legend>Kolik toho má být</legend>
					<div class="plans">
						<label>
							<input type="radio" value="zdarma" bind:group={plan} />
							<span class="dot"></span>
							<span><strong>Zdarma</strong> jedno téma, jednou měsíčně</span>
						</label>
						<label>
							<input type="radio" value="stovka" bind:group={plan} />
							<span class="dot"></span>
							<span>
								<strong>100 Kč měsíčně</strong> všechna témata, vaše strany a jejich sliby
							</span>
						</label>
					</div>

					{#if plan === 'stovka'}
						<div class="parties" transition:slide={{ duration: ms }}>
							<p>Které strany chcete mít pod dohledem?</p>
							<div class="topics">
								{#each PARTIES as party (party.slug)}
									<label>
										<input type="checkbox" value={party.slug} bind:group={parties} />
										<span class="tick"><Icon name="check" size="18px" /></span>
										{party.label}
									</label>
								{/each}
							</div>
						</div>
					{/if}
				</fieldset>

				<div class="send">
					<label for="email">Kam to máme posílat</label>
					<div class="line">
						<input
							id="email"
							name="email"
							type="email"
							autocomplete="email"
							bind:value={email}
							oninput={() => (error = null)}
							aria-invalid={error === 'empty' || error === 'invalid'}
							aria-describedby="email-note"
						/>
						<button>{plan === 'zdarma' ? 'Odebírat zdarma' : 'Odebírat za 100 Kč'}</button>
					</div>
					<p
						id="email-note"
						class={{ error: error === 'empty' || error === 'invalid' }}
						aria-live="polite"
					>
						{#if error === 'empty'}
							Chybí e-mail. Bez něj vám nemáme kam psát.
						{:else if error === 'invalid'}
							Tahle adresa není celá. Zkontrolujte ji, prosím.
						{:else if sent}
							Tohle je jen návrh vzhledu, nic jsme neodeslali.
						{:else}
							Zrušíte to odkazem v každém e-mailu.
						{/if}
					</p>
				</div>
			</form>
		</main>

		<aside aria-label="Ukázka e-mailu, který vám přijde">
			{@render mail()}
		</aside>
	</div>

	<footer><Legal /></footer>
</div>

<style>
	/* Three given colours: rust #9d3f0d is the page, sage #9ab0aa is whatever the reader picked,
	   dark brown #391b17 is text on light, the button and the footer. Added: white and shades. */
	.dopis {
		--field: #9d3f0d;
		--field-deep: #7e310a;
		--on-field: #fff;
		--on-field-soft: #fbe3d7;
		--ink: #391b17;
		--paper: #fff;
		--paper-soft: #72554e;
		--rule: #dbe3e0;
		--yours: #9ab0aa;
		--on-yours: #391b17;
		background: var(--field);
		color: var(--on-field);
		font-family: 'Sofia Sans', sans-serif;
		font-size: 19px;
		line-height: 1.5;
	}
	p,
	h1,
	h2,
	h3 {
		margin: 0;
		color: inherit;
	}
	h1,
	h2,
	h3,
	legend,
	.send > label {
		font-family: 'Sofia Sans', sans-serif;
	}
	main {
		padding: 28px 24px 72px;
	}
	.logo {
		display: inline-block;
		color: var(--on-field);
		font:
			400 clamp(29px, 8vw, 34px) / 1.2 'Monoton',
			sans-serif;
		text-decoration: none;
	}
	h1 {
		max-width: 12ch;
		margin: 48px 0 56px;
		font-family: 'Sofia Sans Extra Condensed', sans-serif;
		font-size: clamp(64px, 19vw, 104px);
		font-weight: 900;
		line-height: 0.9;
		letter-spacing: -0.01em;
	}

	fieldset {
		min-width: 0;
		padding: 0;
		margin: 0 0 56px;
		border: 0;
	}
	legend,
	.send > label {
		display: block;
		padding: 0;
		margin-bottom: 20px;
		font-size: 24px;
		font-weight: 800;
		line-height: 1.2;
	}
	input[type='checkbox'],
	input[type='radio'] {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}

	.topics {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.topics label {
		display: inline-flex;
		align-items: center;
		min-height: 46px;
		padding: 8px 20px;
		border-radius: 6px;
		background: var(--field-deep);
		font-weight: 500;
		line-height: 1.2;
		cursor: pointer;
	}
	.topics label:hover {
		background: #692706;
	}
	.topics label:has(:checked) {
		padding-inline: 9px;
		color: var(--on-yours);
		background: var(--yours);
	}
	.tick {
		display: none;
		width: 18px;
		margin-right: 4px;
		line-height: 1;
	}
	label:has(:checked) > .tick {
		display: inline-block;
	}

	.plans {
		display: grid;
		gap: 4px;
	}
	.plans label {
		display: flex;
		gap: 14px;
		padding: 10px 0;
		color: var(--on-field-soft);
		cursor: pointer;
	}
	.plans strong {
		display: block;
		color: var(--on-field);
		font-size: 22px;
		font-weight: 700;
		line-height: 1.3;
	}
	.dot {
		flex: none;
		width: 24px;
		height: 24px;
		margin-top: 2px;
		border: 2px solid var(--on-field);
		border-radius: 50%;
	}
	label:has(:checked) > .dot {
		border: 7px solid var(--yours);
		background: var(--ink);
	}
	.parties > p {
		padding-top: 20px;
		margin-bottom: 14px;
	}

	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.line input {
		flex: 1 1 260px;
		width: auto;
		min-width: 0;
		padding: 15px 18px;
		border: 3px solid transparent;
		border-radius: 6px;
		background: var(--paper);
		color: var(--ink);
		font-size: 19px;
		line-height: 1.3;
	}
	.line input[aria-invalid='true'] {
		border-color: var(--ink);
	}
	.line button {
		flex: 0 1 auto;
		padding: 17px 30px;
		border: 0;
		border-radius: 6px;
		background: var(--ink);
		color: var(--paper);
		font:
			700 19px/1.3 'Sofia Sans',
			sans-serif;
		cursor: pointer;
	}
	.line button:hover {
		background: #5a2f28;
	}
	#email-note {
		margin-top: 12px;
		color: var(--on-field-soft);
	}
	.error,
	#email-note.error {
		color: var(--on-field);
		font-weight: 700;
	}
	fieldset .error {
		margin-top: 14px;
	}
	.dopis :focus-visible,
	label:has(:focus-visible) {
		outline: 3px solid var(--on-field);
		outline-offset: 3px;
	}

	/* The e-mail: a sheet of paper that rewrites itself. */
	aside {
		display: none;
		background: var(--paper);
	}
	aside,
	.inline-mail {
		color: var(--ink);
	}
	.mail :focus-visible {
		outline-color: var(--field);
	}
	.inline-mail {
		margin: 0 -24px 64px;
		background: var(--paper);
	}
	.mail {
		padding: 48px 24px 56px;
	}
	.sender,
	.foot,
	.result {
		color: var(--paper-soft);
	}
	.sender strong {
		color: var(--ink);
	}
	h2 {
		margin: 6px 0 24px;
		font-size: clamp(30px, 7.6vw, 40px);
		font-weight: 800;
		line-height: 1.12;
		letter-spacing: -0.015em;
	}
	.mail p {
		max-width: 60ch;
	}
	.item {
		padding: 18px 0;
		border-top: 1px solid var(--rule);
	}
	.watch {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px 12px;
	}
	h3 {
		margin-bottom: 4px;
		font-size: 21px;
		font-weight: 700;
		line-height: 1.3;
	}
	.result {
		margin-top: 4px;
	}
	.result a {
		color: var(--ink);
		font-weight: 600;
	}
	.yours {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 8px;
	}
	.watch .yours {
		margin: 0;
	}
	.yours span {
		padding: 2px 8px;
		border-radius: 4px;
		background: var(--yours);
		color: var(--on-yours);
		font-weight: 600;
	}
	.link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.foot {
		padding-top: 18px;
		border-top: 1px solid var(--rule);
		font-size: 17px;
	}

	footer {
		padding: 56px 24px 72px;
		background: var(--ink);
		color: #c6d2ce;
	}

	/* Laptop: both halves run to the edges of the screen and the e-mail stays in view. */
	@media (min-width: 1000px) {
		.split {
			display: grid;
			grid-template-columns: minmax(0, 1fr) clamp(430px, 41vw, 1000px);
		}
		main {
			padding: 28px clamp(40px, 4vw, 96px) 80px clamp(36px, 3.4vw, 96px);
		}
		h1 {
			max-width: none;
			margin: clamp(28px, 5vh, 64px) 0 clamp(32px, 5vh, 60px);
			font-size: clamp(80px, 8vw, 208px);
			line-height: 0.88;
		}
		aside {
			display: block;
		}
		.inline-mail {
			display: none;
		}
		form {
			max-width: 1320px;
		}
		.plans {
			grid-template-columns: 1fr 1fr;
			gap: 32px;
		}
		.mail {
			position: sticky;
			top: 0;
			height: 100vh;
			padding: 32px clamp(36px, 3.6vw, 84px);
			overflow-y: auto;
		}
		footer {
			padding: 64px clamp(36px, 3.4vw, 96px) 72px;
		}
	}
	@media (min-width: 1900px) {
		.dopis {
			font-size: 21px;
		}
	}
</style>
