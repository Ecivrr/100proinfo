<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PaymentLogos from '#lib/components/PaymentLogos.svelte';
	import RecurringConsent from '#lib/components/RecurringConsent.svelte';
	import SamplePreview from '#lib/components/signup/SamplePreview.svelte';
	import { CONSENT_TEXT, PARTY_CONSENT_TEXT } from '#lib/consent.ts';
	import { OPERATOR } from '#lib/operator.ts';
	import { PARTIES } from '#lib/parties.ts';
	import { PLANS, type Plan } from '#lib/plans.ts';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS } from '#lib/topics.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const initialTopics = () => (data.tema ? [data.tema] : []);

	let selected = $state<string[]>(initialTopics());
	let plan = $state<Plan | null>(null);
	let keep = $state<string | null>(null);
	let parties = $state<string[]>([]);
	let email = $state('');
	let consent = $state(false);
	let partyConsent = $state(false);
	let recurringConsent = $state(false);
	let paying = $state(false);
	let submitting = $state(false);
	let missing = $state<'temata' | 'predplatne' | null>(null);

	const vote = SAMPLE_VOTES[0];
	const chosen = $derived(TOPICS.filter((t) => selected.includes(t.slug)));
	const all = $derived(selected.length === TOPICS.length);
	const stovka = $derived(plan === 'stovka');

	// Zdarma has one topic; the others are saved only as "also interested".
	const kept = $derived(chosen.find((t) => t.slug === keep) ?? chosen[0]);
	const ordered = $derived(plan === 'zdarma' ? (kept ? [kept] : []) : chosen);
	const also = $derived(plan === 'zdarma' ? chosen.filter((t) => t !== kept) : []);
	const followed = $derived(PARTIES.filter((p) => stovka && parties.includes(p.slug)));

	async function show(id: string) {
		await tick();
		const target = document.getElementById(id);
		target?.scrollIntoView({ block: 'start' });
		target?.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
	}

	function setPaying(value: boolean) {
		paying = value;
		void show('objednavka');
	}

	/** Topics and the plan are picked outside the form, so the browser can't check them. */
	function complete() {
		missing = selected.length === 0 ? 'temata' : !plan ? 'predplatne' : null;
		if (missing) void show(missing);
		return !missing;
	}
</script>

<svelte:head>
	<title>100proinfo.cz · Předplatné, které vám opravdu něco pošle</title>
	<meta
		name="description"
		content="Za stovku měsíčně zjistíte, jak poslanci hlasují. Ne, co slibují."
	/>
</svelte:head>

{#if form?.ok}
	<section id="hotovo" class="done" {@attach () => void show('hotovo')}>
		<div class="column">
			{#if form.plan === 'stovka'}
				<h1 tabindex="-1">Máte předplaceno.</h1>
				{#if form.emailed}
					<p>
						Potvrzení objednávky jsme poslali na <strong>{email}</strong>. Nic dalšího potvrzovat
						nemusíte.
					</p>
				{:else}
					<p>
						Předplatné běží, jen se nepodařilo odeslat potvrzení na <strong>{email}</strong>. Znovu
						neplaťte, napište nám na <a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>.
					</p>
				{/if}
			{:else}
				<h1 tabindex="-1">Ještě jedno kliknutí.</h1>
				<p>
					Na <strong>{email}</strong> jsme poslali potvrzovací odkaz. Přihlášení platí, až na něj kliknete.
					Odkaz platí 48 hodin.
				</p>
			{/if}
		</div>
	</section>
{:else}
	<section class="hero column">
		<h1>Předplatné, které vám opravdu něco pošle.</h1>
		<div class="side">
			<p>Za stovku měsíčně zjistíte, jak poslanci hlasují. Ne, co slibují.</p>
			<a class="btn btn-primary" href="#temata">Chci to vědět <Icon name="arrow" /></a>
		</div>
	</section>

	<section class="proof">
		<div class="column">
			<p class="when">{vote.date}</p>
			<h2>Zrušení poplatků za ČT a ČRo</h2>
			<p class="sum">{vote.summary}</p>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
			<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
				Kdo byl pro a kdo proti <Icon name="external" />
			</a>
		</div>
	</section>

	<section id="temata" class="topics column">
		<div class="head">
			<h2 tabindex="-1">O co vám jde?</h2>
			<button
				type="button"
				class="all"
				onclick={() => (selected = all ? [] : TOPICS.map((t) => t.slug))}
			>
				{all ? 'Zrušit výběr' : 'Vybrat všechno'}
			</button>
		</div>
		{#if missing === 'temata' && selected.length === 0}
			<p class="error" role="alert">Vyberte aspoň jedno téma, ať víme, o čem psát.</p>
		{/if}
		<div class="tiles">
			{#each TOPICS as topic (topic.slug)}
				<label class="tile" title={topic.help}>
					<input class="hidden" type="checkbox" value={topic.slug} bind:group={selected} />
					<span>{topic.label}</span>
					<i><Icon name="check" /></i>
				</label>
			{/each}
		</div>

		{#if chosen.length > 0}
			<div class="sample">
				<h2>Takhle vám to napíšeme</h2>
				<SamplePreview topics={chosen} />
			</div>
		{/if}
	</section>

	<section id="predplatne">
		<div class="column pick-head">
			<h2 tabindex="-1">Kolik toho chcete?</h2>
			{#if missing === 'predplatne' && !plan}
				<p class="error" role="alert">Vyberte si, jestli to chcete zdarma, nebo za stovku.</p>
			{/if}
		</div>
		<div class="plans">
			<label class="free">
				<input
					class="hidden"
					type="radio"
					value="zdarma"
					bind:group={plan}
					onchange={() => (paying = false)}
				/>
				<span class="price">0 Kč</span>
				<span class="what">Jedno téma. Jednou měsíčně. Na zkoušku stačí.</span>
				<span class="pick">{plan === 'zdarma' ? 'Vybráno' : 'Vybrat'}</span>
			</label>
			<label class="paid">
				<input class="hidden" type="radio" value="stovka" bind:group={plan} />
				<span class="price">100 Kč</span>
				<span class="what">Všechna témata. Vaše strany. Sliby proti hlasování. Každý měsíc.</span>
				<span class="pick">{stovka ? 'Vybráno' : 'Vybrat'}</span>
			</label>
		</div>
		<p class="column parody">
			<s>Pětistovku</s> ani <s>osmistovku</s> nenabízíme.
		</p>
	</section>

	<section id="objednavka" class="order column">
		<form
			method="POST"
			use:enhance={({ cancel }) => {
				if (!complete()) return cancel();
				// Paying is a separate step, so Enter in the e-mail field can't order anything.
				if (stovka && !paying) {
					cancel();
					setPaying(true);
					return;
				}
				submitting = true;
				return async ({ update }) => {
					await update({ reset: false });
					submitting = false;
				};
			}}
		>
			<!-- Everything picked outside this form or in its previous step. -->
			{#if plan}<input type="hidden" name="plan" value={plan} />{/if}
			<input type="hidden" name="email" value={email} />
			{#each ordered as t (t.slug)}<input type="hidden" name="topics" value={t.slug} />{/each}
			{#each also as t (t.slug)}<input type="hidden" name="also" value={t.slug} />{/each}
			{#each followed as p (p.slug)}<input type="hidden" name="parties" value={p.slug} />{/each}
			{#if consent}<input type="hidden" name="consent" value="on" />{/if}
			{#if followed.length > 0 && partyConsent}
				<input type="hidden" name="partyConsent" value="on" />
			{/if}
			{#if data.tema}<input type="hidden" name="tema" value={data.tema} />{/if}

			{#if stovka && paying}
				<h2 tabindex="-1">Zbývá zaplatit</h2>
				<p class="big">
					Přehledy pošleme na <strong>{email}</strong>. Je adresa správně?
				</p>
				<p>
					Dnes 100 Kč a pak každý měsíc ve stejný den znovu, dokud předplatné nezrušíte. Zrušíte ho
					kdykoli odkazem v e-mailu. Cena je konečná, nejsme plátci DPH.
				</p>
				<RecurringConsent bind:checked={recurringConsent} />
				<p class="test">Platbu zatím jen zkoušíme, nic se nestrhne.</p>
				{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
				<div class="actions">
					<button class="btn btn-primary" name="testPaid" value="1" disabled={submitting}>
						{submitting ? 'Odesílám…' : 'Zaplatit 100 Kč (test)'}
					</button>
					<button type="button" class="btn" onclick={() => setPaying(false)}>Zpět</button>
				</div>
				<PaymentLogos />
			{:else}
				<h2 tabindex="-1">Kam to poslat?</h2>

				{#if plan === 'zdarma' && chosen.length > 1}
					<fieldset>
						<legend>Zdarma je jedno téma. Které to bude?</legend>
						{#each chosen as topic (topic.slug)}
							<label class="radio">
								<input
									type="radio"
									value={topic.slug}
									checked={kept === topic}
									onchange={() => (keep = topic.slug)}
								/>
								{topic.label}
							</label>
						{/each}
						<p class="hint">Ostatní si poznamenáme, kdybyste později chtěli víc.</p>
					</fieldset>
				{/if}

				{#if stovka}
					<fieldset>
						<legend>Které strany chcete mít pod dohledem?</legend>
						<p class="hint">Nemusí to být ty, které volíte. Klidně žádnou.</p>
						<div class="parties">
							{#each PARTIES as party (party.slug)}
								<label class="tile">
									<input class="hidden" type="checkbox" value={party.slug} bind:group={parties} />
									{party.label}
								</label>
							{/each}
						</div>
						{#if followed.length > 0}
							<label class="check">
								<input type="checkbox" required bind:checked={partyConsent} />
								<span>{PARTY_CONSENT_TEXT}</span>
							</label>
						{/if}
					</fieldset>
				{/if}

				<label>
					<span class="label">E-mail</span>
					<input type="email" required autocomplete="email" bind:value={email} />
				</label>
				<label class="check">
					<input type="checkbox" required bind:checked={consent} />
					<span>{CONSENT_TEXT}</span>
				</label>
				{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
				<div class="actions">
					<button class="btn btn-primary" disabled={submitting}>
						{#if submitting}
							Odesílám…
						{:else}
							{stovka ? 'K platbě' : plan ? 'Odebírat zdarma' : 'Pokračovat'}
							<Icon name="arrow" />
						{/if}
					</button>
				</div>
			{/if}
		</form>

		<aside aria-label="Váš výběr">
			<dl>
				<dt>Témata</dt>
				<dd>
					{#if ordered.length === 0}
						<a href="#temata">Vybrat témata</a>
					{:else if ordered.length === TOPICS.length}
						Všech {TOPICS.length}
					{:else}
						{ordered.map((t) => t.label).join(', ')}
					{/if}
				</dd>
				{#if followed.length > 0}
					<dt>Strany</dt>
					<dd>{followed.map((p) => p.label).join(', ')}</dd>
				{/if}
				<dt>Předplatné</dt>
				<dd>
					{#if plan}{PLANS[plan].label}{:else}<a href="#predplatne">Vybrat předplatné</a>{/if}
				</dd>
			</dl>
			{#if plan}
				<p class="total">{stovka ? '100 Kč' : '0 Kč'}</p>
				<p>{stovka ? 'měsíčně, zrušíte kdykoli' : 'napořád, odhlásíte se kdykoli'}</p>
			{/if}
		</aside>
	</section>
{/if}

<style>
	h1 {
		margin: 0;
		font-size: clamp(35px, 8.1vw, 118px);
		line-height: 1;
	}
	h2 {
		margin: 0;
		font-size: clamp(30px, 5.2vw, 66px);
		line-height: 1.06;
	}
	h1:focus,
	h2:focus {
		outline: none;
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
	.side p {
		margin: 0;
	}

	.proof {
		padding-block: calc(var(--cut) + 70px);
		background: var(--acc);
		color: var(--on-acc);
		clip-path: polygon(0 var(--cut), 100% 0, 100% calc(100% - var(--cut)), 0 100%);
	}
	.when {
		margin: 0;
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
		font-size: 21px;
		font-weight: 700;
		text-underline-offset: 6px;
	}
	.proof a:focus-visible,
	.done a:focus-visible {
		outline-color: var(--on-acc);
	}

	/* Topics */
	.topics {
		padding-block: clamp(90px, 14vh, 150px) clamp(50px, 8vh, 90px);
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
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 10px;
	}
	.tile {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		min-height: 84px;
		padding: 18px 24px;
		background: var(--surface);
		font-size: 21px;
		font-weight: 600;
		line-height: 1.25;
		cursor: pointer;
	}
	.tile:hover {
		background: var(--panel);
	}
	.tile:has(:checked) {
		background: var(--ink);
		color: var(--surface);
	}
	.tiles .tile:has(:checked) {
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 26px), calc(100% - 26px) 100%, 0 100%);
	}
	.tile i {
		visibility: hidden;
	}
	.tile:has(:checked) i {
		visibility: visible;
	}
	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	.tile:has(:focus-visible) {
		clip-path: none !important;
		outline: 4px solid var(--acc);
		outline-offset: 3px;
	}
	.sample {
		margin-top: clamp(80px, 12vh, 130px);
	}
	.sample h2 {
		margin-bottom: 44px;
	}

	/* Plans */
	.pick-head {
		padding-block: clamp(50px, 8vh, 90px) 52px;
	}
	.pick-head .error {
		margin: 24px 0 0;
	}
	.plans {
		display: grid;
		grid-template-columns: 2fr 3fr;
		background: var(--surface);
	}
	.plans label {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: clamp(48px, 8vw, 110px) var(--gutter) clamp(48px, 8vw, 110px) var(--edge);
		cursor: pointer;
	}
	.plans .paid {
		padding-left: calc(var(--cut) + 40px);
		background: var(--acc);
		color: var(--on-acc);
		clip-path: polygon(var(--cut) 0, 100% 0, 100% 100%, 0 100%);
	}
	.price {
		font: 400 clamp(46px, 8.6vw, 128px) / 1 var(--display);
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
		color: var(--surface);
		box-shadow: none;
	}
	.paid:has(:checked) .pick {
		background: var(--surface);
		color: var(--acc);
		box-shadow: none;
	}
	.plans label:has(:focus-visible) .pick {
		outline: 4px solid currentColor;
		outline-offset: 4px;
	}
	.paid:has(:checked:focus-visible) .pick {
		outline-color: var(--surface);
	}
	.free:has(:checked:focus-visible) .pick {
		outline-color: var(--ink);
	}
	.parody {
		margin-block: 32px 0;
	}

	/* Order */
	.order {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(280px, 380px);
		align-items: start;
		gap: 56px clamp(40px, 7vw, 100px);
		padding-block: clamp(90px, 14vh, 150px) clamp(100px, 16vh, 170px);
	}
	form {
		display: grid;
		gap: 40px;
	}
	form p {
		margin: 0;
	}
	fieldset {
		display: grid;
		gap: 20px;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-bottom: 14px;
		padding: 0;
		font-size: 23px;
		font-weight: 700;
		line-height: 1.3;
	}
	.hint {
		color: var(--muted);
	}
	.parties {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.parties .tile {
		min-height: 58px;
		padding: 12px 22px;
	}
	.radio {
		display: flex;
		align-items: center;
		gap: 16px;
		cursor: pointer;
	}
	.big {
		font-size: clamp(21px, 2.2vw, 26px);
		line-height: 1.4;
	}
	.big strong,
	.done strong {
		overflow-wrap: anywhere;
	}
	.test {
		padding: 16px 22px;
		background: var(--highlight);
		font-weight: 700;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	aside {
		position: sticky;
		top: 32px;
		padding: 40px 36px 48px;
		background: var(--ink);
		color: var(--surface);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 44px), calc(100% - 44px) 100%, 0 100%);
	}
	aside :focus-visible {
		outline-color: var(--surface);
	}
	dl,
	aside p {
		margin: 0;
	}
	dt {
		color: var(--line);
		font-size: 17px;
	}
	dd {
		margin: 0 0 24px;
		font-weight: 700;
		line-height: 1.4;
	}
	.total {
		font: 400 52px/1.1 var(--display);
		letter-spacing: -0.03em;
	}

	/* Finished order */
	.done {
		margin-top: 40px;
		padding-block: calc(var(--cut) + 70px);
		background: var(--acc);
		color: var(--on-acc);
		clip-path: polygon(0 var(--cut), 100% 0, 100% 100%, 0 100%);
	}
	.done p {
		max-width: 40ch;
		margin: 44px 0 0;
		font-size: clamp(21px, 2.3vw, 27px);
		line-height: 1.45;
	}

	@media (max-width: 900px) {
		.order {
			grid-template-columns: minmax(0, 1fr);
		}
		aside {
			position: static;
		}
	}
	@media (max-width: 720px) {
		.plans {
			grid-template-columns: 1fr;
		}
		.plans .paid {
			padding-top: calc(var(--cut) + 56px);
			padding-left: var(--gutter);
			clip-path: polygon(0 var(--cut), 100% 0, 100% 100%, 0 100%);
		}
	}
</style>
