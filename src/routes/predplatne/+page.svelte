<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { OPERATOR } from '#lib/operator.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	const terms: [string, string][] = [
		['Předmět platby', 'Předplatné Stovka: přehled hlasování Poslanecké sněmovny e-mailem'],
		['Částka', '100 Kč měsíčně, pevná částka (konečná cena)'],
		['Četnost', 'Jednou měsíčně, pravidelně'],
		[
			'Datum strhávání',
			'První platba při objednání, další vždy ve stejný den každého následujícího měsíce'
		],
		['Doba trvání', 'Na dobu neurčitou, dokud předplatné nezrušíte'],
		['Způsob platby', 'Platební karta přes platební bránu GoPay']
	];
</script>

<svelte:head>
	<title>Předplatné Stovka · 100 pro info</title>
</svelte:head>

<section class="card">
	<span class="label">Objednávka předplatného</span>
	<h1>Stovka · 100 Kč měsíčně</h1>
	<p class="lead">
		Pravidelný přehled toho, jak Sněmovna hlasovala o tématech, která si vyberete. U každého
		hlasování srovnání se sliby stran, které sledujete, a odkaz na oficiální zdroj.
	</p>

	<ul class="features">
		<li>Všech 21 témat a každé podstatné hlasování v nich</li>
		<li>Strany, které si sami vyberete, a ověření jejich slibů</li>
		<li>Co se ve Sněmovně chystá</li>
		<li>Krátké upozornění, když se hlasuje o něčem velkém</li>
	</ul>

	<h2>Podmínky opakované platby</h2>
	<dl class="terms">
		{#each terms as [term, value] (term)}
			<dt>{term}</dt>
			<dd>{value}</dd>
		{/each}
	</dl>

	<div class="notes">
		<p>
			<strong>Změna nastavení:</strong> témata, strany a četnost e-mailů změníte odkazem „Upravit“ v
			každém e-mailu. S čímkoli dalším napište na
			<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>.
		</p>
		<p>
			<strong>Zrušení:</strong> předplatné zrušíte kdykoli jedním kliknutím na odkaz „Zrušit
			předplatné“ v každém e-mailu, nebo e-mailem na
			<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>. Po zrušení už žádnou další platbu
			nestrhneme. Podrobnosti najdete v
			<a href={resolve('/obchodni-podminky')}>obchodních podmínkách</a>.
		</p>
		<p>
			<strong>Bezpečnost plateb:</strong> platbu kartou zpracovává GoPay s.r.o., která je certifikovaná
			podle bezpečnostního standardu PCI DSS Level 1. Údaje o vaší kartě nevidíme ani je neukládáme.
		</p>
	</div>

	{#if form?.ok}
		<div class="done" role="status">
			<span class="label">Testovací režim</span>
			<p>
				Objednávka je v pořádku. Platební brána GoPay se připojí po aktivaci, zatím se nic nestrhlo.
			</p>
		</div>
	{:else}
		<form method="POST" use:enhance class="order">
			<label class="field">
				<span class="label">E-mail</span>
				<input type="email" name="email" required autocomplete="email" />
			</label>

			<label class="check">
				<input type="checkbox" name="recurringConsent" required />
				<span>
					Souhlasím s opakovanou platbou <strong>100 Kč měsíčně</strong> za předplatné Stovka,
					strhávanou z mé platební karty jednou měsíčně až do zrušení, a s tím, že GoPay s.r.o.
					uloží mé platební údaje pro účely těchto opakovaných plateb. Souhlasím s
					<a href={resolve('/obchodni-podminky')}>obchodními podmínkami</a> a beru na vědomí
					<a href={resolve('/zasady-ochrany-osobnich-udaju')}>zásady ochrany osobních údajů</a>.
				</span>
			</label>

			{#if form?.error}
				<p class="error" role="alert">{form.error}</p>
			{/if}

			<button class="btn btn-primary">Objednat a zaplatit 100 Kč</button>

			<div class="logos" aria-label="Přijímané platební karty a zabezpečení">
				<span>VISA</span>
				<span>Mastercard</span>
				<span>Visa Secure</span>
				<span>Mastercard ID Check</span>
				<span>GoPay</span>
			</div>
		</form>
	{/if}

	<div class="operator">
		<span class="label">Provozovatel</span>
		<p>
			{OPERATOR.name}, IČO {OPERATOR.ico}<br />
			{OPERATOR.address}<br />
			<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>{#if OPERATOR.phone}
				· {OPERATOR.phone}{/if}
		</p>
	</div>
</section>

<style>
	.lead {
		font-size: 17px;
	}
	.features {
		margin: 0 0 24px;
		padding-left: 20px;
	}
	.features li {
		margin-bottom: 4px;
	}
	.terms {
		display: grid;
		grid-template-columns: minmax(140px, max-content) 1fr;
		margin: 0 0 20px;
		border-top: 2px solid var(--ink);
	}
	.terms dt,
	.terms dd {
		margin: 0;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}
	.terms dt {
		padding-right: 16px;
		font: 600 12px/1.6 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
		color: var(--muted);
	}
	.notes {
		padding: 16px;
		background: var(--panel);
		font-size: 15px;
	}
	.notes p:last-child {
		margin-bottom: 0;
	}
	.order {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-top: 24px;
		padding-top: 20px;
		border-top: var(--border);
	}
	.field {
		display: flex;
		flex-direction: column;
	}
	.field input {
		padding: 12px;
		border: 2px solid var(--ink);
		border-radius: 0;
		background: var(--surface);
		font: 16px/1.3 var(--sans);
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		font-size: 14px;
		line-height: 1.5;
	}
	.check input {
		accent-color: var(--ink);
		width: 18px;
		height: 18px;
		flex: none;
		margin: 2px 0 0;
	}
	.order .btn {
		align-self: flex-start;
	}
	.logos {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.logos span {
		padding: 4px 8px;
		border: 1.5px solid var(--line-strong);
		font: 600 11px/1.4 var(--mono);
		letter-spacing: 1px;
		text-transform: uppercase;
		color: var(--muted);
	}
	.error {
		margin: 0;
		color: var(--error);
		font-weight: 600;
	}
	.done {
		margin-top: 24px;
		padding: 16px;
		border-left: 6px solid var(--success);
		background: var(--panel);
	}
	.done p {
		margin: 0;
	}
	.operator {
		margin-top: 28px;
		padding-top: 16px;
		border-top: 1px solid var(--line);
		font-size: 14px;
	}
	.operator p {
		margin: 0;
	}
	@media (max-width: 520px) {
		.terms {
			grid-template-columns: 1fr;
		}
		.terms dt {
			padding-bottom: 0;
			border-bottom: 0;
		}
	}
</style>
