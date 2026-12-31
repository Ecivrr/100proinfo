<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import SamplePreview from '#lib/components/signup/SamplePreview.svelte';
	import { TOPICS } from '#lib/topics.ts';
	import { PARTIES } from '#lib/parties.ts';
	import { PLANS, type Plan } from '#lib/plans.ts';
	import { CONSENT_TEXT, PARTY_CONSENT_TEXT } from '#lib/consent.ts';
	import { OPERATOR } from '#lib/operator.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	type Step = 'topics' | 'preview' | 'plan' | 'details' | 'payment';

	const initialTopics = () => (data.tema ? [data.tema] : []);

	let step = $state<Step>('topics');
	let selected = $state<string[]>(initialTopics());
	let plan = $state<Plan | null>(null);
	let keep = $state<string | null>(null);
	let email = $state('');
	let consent = $state(false);
	let parties = $state<string[]>([]);
	let partyConsent = $state(false);
	let submitting = $state(false);
	let detailsEl = $state<HTMLFieldSetElement>();

	const chosen = $derived(TOPICS.filter((t) => selected.includes(t.slug)));
	const allSelected = $derived(selected.length === TOPICS.length);
	const keptTopic = $derived(keep && selected.includes(keep) ? keep : (chosen[0]?.slug ?? null));
	const submitTopics = $derived(
		plan === 'stovka' ? chosen.map((t) => t.slug) : keptTopic ? [keptTopic] : []
	);
	const submitAlso = $derived(
		plan === 'zdarma' ? chosen.map((t) => t.slug).filter((s) => s !== keptTopic) : []
	);
	const submitParties = $derived(plan === 'stovka' ? parties : []);

	const stepNumbers: Record<Step, number> = {
		topics: 1,
		preview: 2,
		plan: 3,
		details: 4,
		payment: 5
	};
	const totalSteps = $derived(plan === 'stovka' ? 5 : 4);

	async function go(next: Step) {
		step = next;
		await tick();
		document.getElementById('flow')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function toggleAll() {
		selected = allSelected ? [] : TOPICS.map((t) => t.slug);
	}

	function toPayment() {
		if (detailsEl && !detailsEl.reportValidity()) return;
		void go('payment');
	}
</script>

<svelte:head>
	<title>100 pro info · Přihlášení k odběru</title>
</svelte:head>

<div class="home">
	<header class="hero">
		<p class="label">Předplatné, které vám něco pošle</p>
		<h1>Víte, jak hlasoval váš poslanec?</h1>
		<p class="lead">
			Pošleme vám, jak Sněmovna hlasovala o tématech, která vás zajímají. Srozumitelně a se zdrojem.
		</p>
		<p class="lead">
			Ve Stovce si k tomu vyberete strany:
			{#each PARTIES as party, i (party.slug)}
				{i === 0 ? '' : i === PARTIES.length - 1 ? ' nebo ' : ', '}<span class="party">
					{party.label}
				</span>{i === PARTIES.length - 1 ? '.' : ''}
			{/each}
		</p>
		<p class="dev-note">Ukázka · vývojová verze</p>
	</header>

	<div id="flow" class="card">
		{#if form?.ok}
			<section class="done">
				<p class="label">Hotovo</p>
				{#if form.plan === 'stovka'}
					<h2>Předplatné je aktivní</h2>
					{#if form.emailed}
						<p>
							Potvrzení objednávky jsme poslali na <strong>{email}</strong>. Nic dalšího potvrzovat
							nemusíte.
						</p>
					{:else}
						<p>
							Předplatné běží, jen se nepodařilo odeslat potvrzení na <strong>{email}</strong>.
							Znovu neplaťte, napište nám na
							<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>.
						</p>
					{/if}
				{:else}
					<h2>Zkontrolujte e-mail</h2>
					<p>
						Poslali jsme vám potvrzovací odkaz. Přihlášení platí, až na něj kliknete. Odkaz platí 48
						hodin.
					</p>
				{/if}
			</section>
		{:else}
			<form
				method="POST"
				use:enhance={({ submitter, cancel }) => {
					// Enter in the e-mail field must not skip the (test) payment step.
					if (plan === 'stovka' && submitter?.getAttribute('name') !== 'testPaid') {
						cancel();
						toPayment();
						return;
					}
					submitting = true;
					return async ({ update }) => {
						await update();
						submitting = false;
					};
				}}
			>
				<!-- Hidden inputs mirror the client state, so every step can submit the full sign-up. -->
				{#if plan}<input type="hidden" name="plan" value={plan} />{/if}
				<input type="hidden" name="email" value={email} />
				{#each submitTopics as slug (slug)}<input type="hidden" name="topics" value={slug} />{/each}
				{#each submitAlso as slug (slug)}<input type="hidden" name="also" value={slug} />{/each}
				{#each submitParties as slug (slug)}<input
						type="hidden"
						name="parties"
						value={slug}
					/>{/each}
				{#if consent}<input type="hidden" name="consent" value="on" />{/if}
				{#if plan === 'stovka' && parties.length > 0 && partyConsent}<input
						type="hidden"
						name="partyConsent"
						value="on"
					/>{/if}
				{#if data.tema}<input type="hidden" name="tema" value={data.tema} />{/if}

				<div class="progress">
					<span class="label">Krok {stepNumbers[step]} z {totalSteps}</span>
					<span class="dots" aria-hidden="true">
						{#each { length: totalSteps }, i (i)}
							<span class={['dot', { on: i < stepNumbers[step] }]}></span>
						{/each}
					</span>
				</div>

				{#if step === 'topics'}
					<section>
						<h2>Co vás zajímá?</h2>
						<p class="hint">Vyberte jedno nebo víc témat.</p>
						<div class="chips">
							{#each TOPICS as topic (topic.slug)}
								<label class="chip">
									<input type="checkbox" value={topic.slug} bind:group={selected} />
									<span class="chip-body">
										<span class="chip-label">{topic.label}</span>
										<small>{topic.help}</small>
									</span>
								</label>
							{/each}
						</div>
						<div class="actions">
							<button type="button" class="btn" onclick={toggleAll}>
								{allSelected ? 'Zrušit výběr' : 'Vybrat všechno'}
							</button>
							<button
								type="button"
								class="btn btn-primary"
								disabled={selected.length === 0}
								onclick={() => go('preview')}
							>
								Pokračovat
							</button>
						</div>
					</section>
				{:else if step === 'preview'}
					<section>
						<h2>Takhle by vypadal váš přehled</h2>
						<p class="hint">
							Ukázka z hlasování v říjnu 2026{chosen.length > 3
								? ' (první tři vybraná témata)'
								: ''}.
						</p>
						<SamplePreview topics={chosen} />
						<div class="actions">
							<button type="button" class="btn" onclick={() => go('topics')}>Zpět</button>
							<button type="button" class="btn btn-primary" onclick={() => go('plan')}>
								Vybrat předplatné
							</button>
						</div>
					</section>
				{:else if step === 'plan'}
					<section>
						<h2>Vyberte si předplatné</h2>
						<div class="plans">
							{#each Object.entries(PLANS) as [key, p] (key)}
								<label class={['plan', { active: plan === key }]}>
									<input type="radio" value={key} bind:group={plan} />
									<span class="plan-name">{p.label}</span>
									<span class="plan-price">{p.price}</span>
									<span class="plan-summary">{p.summary}</span>
								</label>
							{/each}
							<div class="plan parody">
								<span class="plan-name"><s>Pětistovka</s></span>
								<span class="plan-price"><s>500 Kč</s></span>
								<span class="plan-summary">Nenabízíme.</span>
							</div>
							<div class="plan parody">
								<span class="plan-name"><s>Osmistovka</s></span>
								<span class="plan-price"><s>800 Kč</s></span>
								<span class="plan-summary">Nenabízíme.</span>
							</div>
						</div>

						{#if plan === 'zdarma' && chosen.length > 1}
							<fieldset class="keep">
								<legend>Zdarma má jedno téma. Které si necháte?</legend>
								{#each chosen as topic (topic.slug)}
									<label class="radio">
										<input
											type="radio"
											value={topic.slug}
											checked={keptTopic === topic.slug}
											onchange={() => (keep = topic.slug)}
										/>
										{topic.label}
									</label>
								{/each}
								<p class="hint">Ostatní témata si poznamenáme, kdybyste později chtěli víc.</p>
							</fieldset>
						{/if}

						<div class="actions">
							<button type="button" class="btn" onclick={() => go('preview')}>Zpět</button>
							<button
								type="button"
								class="btn btn-primary"
								disabled={!plan}
								onclick={() => go('details')}
							>
								Pokračovat
							</button>
						</div>
					</section>
				{:else if step === 'details'}
					<section>
						<h2>Vaše údaje</h2>
						<fieldset class="details" bind:this={detailsEl}>
							<label class="field">
								<span class="label">E-mail</span>
								<input type="email" required autocomplete="email" bind:value={email} />
							</label>

							{#if plan === 'stovka'}
								<fieldset class="parties">
									<legend>Které strany chcete sledovat?</legend>
									<p class="hint">
										Nemusíte nám říkat, koho jste volili. Stačí, koho chcete mít pod dohledem.
									</p>
									<div class="chips small">
										{#each PARTIES as party (party.slug)}
											<label class="chip">
												<input type="checkbox" value={party.slug} bind:group={parties} />
												<span class="chip-body">
													<span class="chip-label party">{party.label}</span>
												</span>
											</label>
										{/each}
									</div>
									{#if parties.length > 0}
										<label class="check">
											<input type="checkbox" required bind:checked={partyConsent} />
											<span>{PARTY_CONSENT_TEXT}</span>
										</label>
									{/if}
								</fieldset>
							{/if}

							<label class="check">
								<input type="checkbox" required bind:checked={consent} />
								<span>{CONSENT_TEXT}</span>
							</label>
						</fieldset>

						{#if form?.error && plan === 'zdarma'}<p class="error" role="alert">
								{form.error}
							</p>{/if}

						<div class="actions">
							<button type="button" class="btn" onclick={() => go('plan')}>Zpět</button>
							{#if plan === 'stovka'}
								<button type="button" class="btn btn-primary" onclick={toPayment}>
									Pokračovat
								</button>
							{:else}
								<button type="submit" class="btn btn-primary" disabled={submitting}>
									{submitting ? 'Odesílám…' : 'Odeslat'}
								</button>
							{/if}
						</div>
					</section>
				{:else if step === 'payment'}
					<section>
						<h2>Platba (test)</h2>
						<div class="pay">
							<p class="plan-price">100 Kč / měsíc</p>
							<p>Platbu zatím jen simulujeme, nic se nestrhne.</p>
						</div>
						<p class="pay-email">
							Přehledy budeme posílat na <strong>{email}</strong>. Zkontrolujte prosím, že je adresa
							správně. Předplatné začne platit hned po zaplacení.
						</p>

						{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

						<div class="actions">
							<button type="button" class="btn" onclick={() => go('details')}>Zpět</button>
							<button
								type="submit"
								name="testPaid"
								value="1"
								class="btn btn-primary"
								disabled={submitting}
							>
								{submitting ? 'Odesílám…' : 'Zaplatit 100 Kč (test)'}
							</button>
						</div>
					</section>
				{/if}
			</form>
		{/if}
	</div>
</div>

<style>
	.hero {
		padding: 8px clamp(4px, 3vw, 20px) 32px;
	}
	.hero .label {
		color: var(--acc);
	}
	.lead {
		max-width: 34em;
		margin: 0 0 14px;
		font-size: 19px;
	}
	.dev-note {
		display: inline-block;
		margin: 6px 0 0;
		padding: 4px 14px;
		border-radius: var(--r-pill);
		background: var(--highlight);
		color: var(--ink-strong);
		font-size: 15px;
	}
	#flow {
		scroll-margin-top: 16px;
	}

	.progress {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 20px;
	}
	.progress .label {
		margin: 0;
	}
	.dots {
		display: flex;
		gap: 6px;
	}
	.dot {
		width: 26px;
		height: 8px;
		border-radius: var(--r-pill);
		background: var(--line);
	}
	.dot.on {
		background: var(--acc);
	}

	.hint {
		margin: 0 0 18px;
		color: var(--muted);
	}
	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-bottom: 8px;
		padding: 0;
		font-size: 20px;
		line-height: 1.35;
		color: var(--ink-strong);
	}

	/* Topic and party choices */
	.chips {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
		gap: 10px;
	}
	.chips.small {
		display: flex;
		flex-wrap: wrap;
		margin-bottom: 18px;
	}
	.chip {
		position: relative;
		display: block;
		cursor: pointer;
	}
	.chip input,
	.plan input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	.chip-body {
		display: flex;
		flex-direction: column;
		gap: 2px;
		height: 100%;
		padding: 14px 18px;
		border-radius: var(--r-md);
		background: var(--panel);
		transition: background-color 0.15s;
	}
	.small .chip-body {
		padding: 9px 18px;
		border-radius: var(--r-pill);
		background: var(--surface);
	}
	.chip:hover .chip-body {
		background: var(--line);
	}
	.chip-label {
		font-size: 18px;
		line-height: 1.35;
		color: var(--ink-strong);
	}
	.chip small {
		font-size: 15px;
		line-height: 1.4;
		color: var(--muted);
	}
	.chip input:checked + .chip-body {
		background: var(--ink);
	}
	.chip input:checked + .chip-body .chip-label {
		color: var(--surface);
	}
	.chip input:checked + .chip-body small {
		color: var(--line);
	}
	.chip input:focus-visible + .chip-body,
	label.plan:has(input:focus-visible) {
		outline: 3px solid var(--link);
		outline-offset: 2px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		margin-top: 28px;
	}

	/* Plans */
	.plans {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
		gap: 12px;
	}
	.plan {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 22px;
		border-radius: var(--r-md);
		background: var(--panel);
		transition: background-color 0.15s;
	}
	label.plan {
		cursor: pointer;
	}
	label.plan:hover {
		background: var(--line);
	}
	label.plan.active {
		background: var(--ink);
		color: var(--surface);
	}
	.plan-name {
		font-size: 18px;
	}
	.plan-price {
		margin: 0;
		font-family: var(--display);
		font-size: 25px;
		line-height: 1.3;
	}
	.plan-summary {
		font-size: 16px;
		line-height: 1.5;
	}
	.parody {
		padding: 16px 22px;
		background: none;
		box-shadow: inset 0 0 0 1.5px var(--line);
		color: var(--muted);
	}
	.parody .plan-price {
		font-size: 20px;
	}

	.keep,
	.parties,
	.pay {
		padding: 22px;
		border-radius: var(--r-md);
		background: var(--panel);
	}
	.keep {
		margin-top: 16px;
	}
	/* A legend sits on the fieldset's edge by default; float keeps it inside the soft panel. */
	.keep legend,
	.parties legend {
		float: left;
		width: 100%;
	}
	.keep legend + *,
	.parties legend + * {
		clear: both;
	}
	.keep .hint {
		margin: 10px 0 0;
		font-size: 16px;
	}
	.radio {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 6px 0;
		cursor: pointer;
	}

	/* Details and payment */
	.details {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.check {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		font-size: 16px;
		line-height: 1.55;
		cursor: pointer;
	}
	.pay p:last-child {
		margin: 8px 0 0;
	}

	.error {
		margin: 20px 0 0;
		padding: 14px 20px;
		border-radius: var(--r-md);
		background: var(--panel);
		color: var(--error);
	}
	.done p:last-child {
		margin: 0;
		font-size: 19px;
	}

	@media (max-width: 480px) {
		.actions .btn {
			flex: 1 1 auto;
		}
	}

	.pay-email {
		margin-top: 20px;
	}

	/* Long addresses must not overflow the card on phones. */
	.pay-email strong,
	.done strong {
		overflow-wrap: anywhere;
	}
</style>
