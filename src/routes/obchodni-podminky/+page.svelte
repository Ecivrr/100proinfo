<script lang="ts">
	import { resolve } from '$app/paths';
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
</script>

<svelte:head>
	<title>Obchodní podmínky · 100proinfo.cz</title>
</svelte:head>

<section class="card">
	<span class="label">Platí od 30. 12. 2026</span>
	<h1>Obchodní podmínky</h1>

	<h2>Kdo službu poskytuje</h2>
	<p>
		{OPERATOR.name}, IČO {OPERATOR.ico}, {OPERATOR.address}, Česká republika. Nejsme plátci DPH.<br
		/>
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>,
		<a href="tel:{OPERATOR.phone}">{phoneDisplay(OPERATOR.phone)}</a>
	</p>

	<h2>Co dostanete</h2>
	<p>
		Přehled hlasování Poslanecké sněmovny e-mailem. Varianta Zdarma stojí 0 Kč, předplatné Stovka
		100 Kč měsíčně. Ceny jsou konečné. Za doručení nic neplatíte, vše chodí e-mailem.
	</p>

	<h2>Objednávka a platba</h2>
	<p>
		Smlouva vzniká odesláním objednávky a zaplacením, u varianty Zdarma potvrzením e-mailu. Stovka
		se platí kartou přes GoPay. První platbu strhneme při objednání, další vždy ve stejný den
		každého následujícího měsíce, dokud předplatné nezrušíte.
	</p>

	<h2>Zrušení</h2>
	<p>
		Předplatné zrušíte kdykoli odkazem v e-mailu nebo zprávou na
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a>. Další platbu už nestrhneme.
	</p>

	<h2>Odstoupení do 14 dnů</h2>
	<p>
		Do 14 dnů od objednání můžete odstoupit bez udání důvodu. Stačí nám napsat e-mail. Celou částku
		vrátíme do 14 dnů stejným způsobem, jakým jste platili.
	</p>

	<h2>Reklamace</h2>
	<p>
		Když přehled nepřijde nebo je v něm chyba, napište na
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a> nebo na adresu výše. Uveďte svůj e-mail a co
		je špatně. Odpovíme e-mailem a reklamaci vyřídíme do 30 dnů: opravou, slevou nebo vrácením peněz.
		Reklamovat nelze výpadek na straně vašeho poskytovatele e-mailu.
	</p>

	<h2>Spory</h2>
	<p>
		Platí české právo. Spotřebitelské spory řeší mimosoudně Česká obchodní inspekce,
		<a href="https://www.coi.cz" rel="external">coi.cz</a>.
	</p>

	<p>
		Jak nakládáme s údaji, popisují
		<a href={resolve('/zasady-ochrany-osobnich-udaju')}>zásady ochrany osobních údajů</a>.
	</p>
</section>

<style>
	h2 {
		margin-top: 44px;
	}
</style>
