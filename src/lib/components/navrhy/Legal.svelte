<script lang="ts">
	import { resolve } from '$app/paths';
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
</script>

<div class="legal">
	<p>
		Nejsme politická strana a s žádnou nespolupracujeme. Tahle stránka je satirická reakce na
		fundraisingovou kampaň jedné z parlamentních stran.
	</p>
	<p>
		{OPERATOR.name}, IČO {OPERATOR.ico}<br />
		{OPERATOR.address.replace(/ (?=\d+$)/, '\u00a0')}<br />
		<a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a><br />
		<a href="tel:{OPERATOR.phone}">{phoneDisplay(OPERATOR.phone)}</a>
	</p>
	<p>
		<a href={resolve('/obchodni-podminky')}>Obchodní podmínky</a><br />
		<a href={resolve('/zasady-ochrany-osobnich-udaju')}>Ochrana osobních údajů</a><br />
		<a href={resolve('/kontaktni-udaje')}>Kontakt</a>
	</p>
</div>

<style>
	.legal {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
		gap: 32px 56px;
		font-size: 16px;
		line-height: 1.7;
	}
	p {
		max-width: 38ch;
		margin: 0;
	}
	a {
		color: inherit;
	}
</style>
