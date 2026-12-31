<script lang="ts">
	import { OPERATOR, phoneDisplay } from '#lib/operator.ts';
</script>

<svelte:head>
	<title>Kontaktní údaje · 100proinfo.cz</title>
</svelte:head>

<section class="card">
	<span class="label">Kontakt</span>
	<h1>Kontaktní údaje</h1>
	<p>Službu 100 pro info provozuje:</p>
	<p>
		<strong>{OPERATOR.name}</strong><br />
		IČO {OPERATOR.ico}<br />
		{OPERATOR.address}
	</p>
	<p>
		E-mail: <a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a><br />
		Telefon: <a href="tel:{OPERATOR.phone}">{phoneDisplay(OPERATOR.phone)}</a>
	</p>
</section>
