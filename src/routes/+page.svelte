<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import SamplePreview from '#lib/components/signup/SamplePreview.svelte';
	import { TOPICS } from '#lib/topics.ts';
	import { PARTIES } from '#lib/parties.ts';
	import { PLANS, type Plan } from '#lib/plans.ts';
	import { CONSENT_TEXT, PARTY_CONSENT_TEXT } from '#lib/consent.ts';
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

<div class="page">
	<div class="card">
		<header class="hero">
			<p class="label">Předplatné, které vám něco pošle</p>
			<h1>Víte, jak hlasoval váš poslanec?</h1>
			<p class="lead">
				Pošleme vám, jak Sněmovna hlasovala o tématech, která vás zajímají. Srozumitelně a se
				zdrojem.
			</p>
			<p class="dev-note">Ukázka · vývojová verze</p>
		</header>

		<div id="flow">
			{#if form?.ok}
				<section class="done">
					<p class="label">Hotovo</p>
					<h2>Zkontrolujte e-mail</h2>
					<p>
						Poslali jsme vám potvrzovací odkaz. Přihlášení platí, až na něj kliknete. Odkaz platí 48
						hodin.
					</p>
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
					{#each submitTopics as slug (slug)}<input
							type="hidden"
							name="topics"
							value={slug}
						/>{/each}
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

					<p class="progress label">Krok {stepNumbers[step]} / {totalSteps}</p>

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
								<button type="button" class="secondary" onclick={toggleAll}>
									{allSelected ? 'Zrušit výběr' : 'Vybrat všechno'}
								</button>
								<button
									type="button"
									class="primary"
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
								<button type="button" class="secondary" onclick={() => go('topics')}>Zpět</button>
								<button type="button" class="primary" onclick={() => go('plan')}>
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
								<div class="plan parody" aria-label="Nenabízíme">
									<span class="plan-name"><s>Pětistovka</s></span>
									<span class="plan-price"><s>500 Kč</s></span>
									<span class="plan-summary">Nenabízíme.</span>
								</div>
								<div class="plan parody" aria-label="Nenabízíme">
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
								<button type="button" class="secondary" onclick={() => go('preview')}>Zpět</button>
								<button
									type="button"
									class="primary"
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
														<span class="chip-label">{party.label}</span>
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
								<button type="button" class="secondary" onclick={() => go('plan')}>Zpět</button>
								{#if plan === 'stovka'}
									<button type="button" class="primary" onclick={toPayment}>Pokračovat</button>
								{:else}
									<button type="submit" class="primary" disabled={submitting}>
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

							{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

							<div class="actions">
								<button type="button" class="secondary" onclick={() => go('details')}>Zpět</button>
								<button
									type="submit"
									name="testPaid"
									value="1"
									class="primary"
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
</div>

<style>
	.page {
		color: var(--ink);
		font-family: var(--sans);
		box-sizing: border-box;
	}
	.page :global(*),
	.page :global(*::before),
	.page :global(*::after) {
		box-sizing: border-box;
	}
	.card {
		max-width: 720px;
		margin: 0 auto;
		background: var(--white);
		border: var(--border);
	}
	.hero,
	section {
		padding: 24px;
	}
	.hero {
		border-bottom: var(--border);
	}
	.label {
		margin: 0 0 8px;
		font: 600 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
		color: var(--muted);
	}
	h1,
	h2 {
		color: var(--ink-strong);
		margin: 0 0 12px;
		font-family: var(--display);
		font-weight: 400;
		text-transform: uppercase;
		line-height: 1.05;
	}
	h1 {
		font-size: clamp(34px, 8vw, 52px);
	}
	h2 {
		font-size: clamp(26px, 5vw, 34px);
	}
	.lead {
		margin: 0 0 12px;
		font-size: 17px;
		line-height: 1.5;
	}
	.dev-note {
		display: inline-block;
		margin: 0;
		padding: 2px 8px;
		background: var(--highlight);
		color: var(--ink-strong);
		font: 600 11px/1.6 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
	}
	.progress {
		margin: 0;
		padding: 12px 24px 0;
	}
	.hint {
		margin: 0 0 16px;
		color: var(--muted);
		line-height: 1.5;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-bottom: 8px;
		font: 700 16px/1.4 var(--sans);
	}

	/* chips */
	.chips {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 8px;
	}
	.chips.small {
		grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
		margin-bottom: 12px;
	}
	.chip {
		position: relative;
		display: block;
		cursor: pointer;
	}
	.chip input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.chip-body {
		display: flex;
		flex-direction: column;
		gap: 4px;
		height: 100%;
		padding: 10px 12px;
		border: 1.5px solid var(--ink);
		background: var(--white);
	}
	.chip-label {
		font: 600 13px/1.3 var(--mono);
		text-transform: uppercase;
		letter-spacing: 0.6px;
	}
	.chip small {
		font-size: 12px;
		line-height: 1.4;
		color: var(--muted);
	}
	.chip input:checked + .chip-body {
		background: var(--ink);
		color: var(--white);
	}
	.chip input:checked + .chip-body small {
		color: var(--line);
	}
	.chip input:focus-visible + .chip-body {
		outline: 3px solid var(--link);
		outline-offset: 2px;
	}

	/* buttons */
	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		margin-top: 24px;
		padding-top: 16px;
		border-top: var(--border);
	}
	button {
		padding: 12px 20px;
		border: 2px solid var(--ink);
		border-radius: 0;
		font: 700 14px/1.2 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
		cursor: pointer;
	}
	.primary {
		background: var(--acc);
		color: var(--on-acc);
		border-color: var(--acc);
		margin-left: auto;
	}
	.secondary {
		background: var(--white);
		color: var(--ink);
	}
	button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
	button:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}

	/* plans */
	.plans {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 12px;
	}
	.plan {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 16px;
		border: var(--border);
		background: var(--white);
	}
	label.plan {
		cursor: pointer;
	}
	.plan input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.plan.active {
		background: var(--ink);
		color: var(--white);
		box-shadow: 6px 6px 0 var(--acc);
	}
	label.plan:has(input:focus-visible) {
		outline: 3px solid var(--link);
		outline-offset: 2px;
	}
	.plan-name {
		font: 600 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
	}
	.plan-price {
		margin: 0;
		font: 400 28px/1.1 var(--display);
	}
	.plan-summary {
		font-size: 13px;
		line-height: 1.45;
	}
	.parody {
		border-style: dashed;
		background: var(--paper);
		color: var(--muted);
	}
	.parody .plan-summary {
		font: 700 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
		color: var(--ink);
	}

	.keep {
		margin-top: 20px;
		padding: 16px;
		background: var(--paper);
		border-left: 6px solid var(--acc);
	}
	.keep .hint {
		margin: 8px 0 0;
		font-size: 13px;
	}
	.radio {
		display: flex;
		gap: 8px;
		align-items: center;
		padding: 4px 0;
		cursor: pointer;
	}

	/* details */
	.details {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.field {
		display: flex;
		flex-direction: column;
	}
	.field input {
		padding: 12px;
		border: 2px solid var(--ink);
		border-radius: 0;
		font: 16px/1.3 var(--sans);
	}
	.field input:focus {
		outline: 3px solid var(--link);
		outline-offset: 0;
	}
	.parties {
		padding: 16px;
		background: var(--paper);
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		font-size: 14px;
		line-height: 1.5;
		cursor: pointer;
	}
	.check input,
	.radio input {
		accent-color: var(--ink);
		width: 18px;
		height: 18px;
		flex: none;
		margin: 2px 0 0;
	}

	.pay {
		padding: 16px;
		border: var(--border);
		background: var(--paper);
	}
	.pay p:last-child {
		margin: 8px 0 0;
	}

	.error {
		margin: 20px 0 0;
		padding: 12px 16px;
		border-left: 6px solid var(--acc);
		background: var(--paper);
		font-weight: 600;
	}

	.done p:last-child {
		margin: 0;
		font-size: 17px;
		line-height: 1.5;
	}

	@media (max-width: 480px) {
		.card {
			border-left: 0;
			border-right: 0;
		}
		.hero,
		section {
			padding: 20px 16px;
		}
		.progress {
			padding: 12px 16px 0;
		}
		.actions button {
			flex: 1 1 auto;
		}
	}
</style>
