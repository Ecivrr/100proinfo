<script lang="ts">
	import { OPERATOR } from '#lib/operator.ts';
</script>

<svelte:head>
	<title>Zásady ochrany osobních údajů · 100 pro info</title>
</svelte:head>

<section class="card">
	<span class="label">Platí od 30. 12. 2026</span>
	<h1>Zásady ochrany osobních údajů</h1>

	<h2>Kdo údaje spravuje</h2>
	<p>
		{OPERATOR.name}, IČO {OPERATOR.ico}, {OPERATOR.address},
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>.
	</p>

	<h2>Co ukládáme a proč</h2>
	<ul>
		<li>E-mail, vybraná témata a předplatné, abychom vám mohli posílat přehled.</li>
		<li>
			Strany, které chcete sledovat, jen u Stovky a jen s vaším výslovným souhlasem. Lze z nich
			usuzovat na politické názory, proto je použijeme jen k sestavení vašeho přehledu.
		</li>
		<li>Znění a čas souhlasu, abychom ho mohli doložit.</li>
		<li>Údaje o platbách, abychom splnili smlouvu a zákon. Číslo karty nevidíme.</li>
	</ul>

	<h2>Komu je předáváme</h2>
	<p>
		Jen službám, bez kterých to nejde: Hetzner (server), Resend (odesílání e-mailů, USA), GoPay
		(platby) a coolLabs (písma na webu). Údaje neprodáváme a žádné straně je nedáme.
	</p>

	<h2>Jak dlouho je máme</h2>
	<p>
		Dokud se neodhlásíte. Odhlášením údaje smažeme. Doklady o platbách uchováváme tak dlouho, jak
		ukládá zákon. Pokud službu nespustíme, smažeme vše do 30 dnů.
	</p>

	<h2>Vaše práva</h2>
	<p>
		Souhlas můžete kdykoli odvolat odkazem v e-mailu. Můžete také chtít výpis, opravu, přenos,
		omezení nebo smazání údajů a vznést námitku. Stačí napsat na
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>. Stížnost můžete podat u Úřadu pro
		ochranu osobních údajů, <a href="https://uoou.gov.cz" rel="external">uoou.gov.cz</a>.
	</p>
</section>

<style>
	h2 {
		margin-top: 28px;
	}
</style>
