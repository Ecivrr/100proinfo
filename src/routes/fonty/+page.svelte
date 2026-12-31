<script lang="ts">
	import { PARTIES } from '#lib/parties.ts';

	// Dev-only font showcase: Major Mono Display + Offside.
	// Party names use the opposite font to the text around them (<b class="p">).
	// Fonts load from coolLabs Fonts (privacy-friendly Google Fonts mirror), which serves only
	// ONE family per request (unlike Google), so each font gets its own link.
	const FONT_FAMILIES = ['Offside', 'Major+Mono+Display'];
	const fontUrl = (family: string) =>
		`https://api.fonts.coollabs.io/css2?family=${family}&display=swap`;
</script>

<svelte:head>
	<title>Písma · ukázka · 100 pro info</title>
	<link rel="preconnect" href="https://api.fonts.coollabs.io" crossorigin="anonymous" />
	{#each FONT_FAMILIES as family (family)}
		<link rel="stylesheet" href={fontUrl(family)} />
	{/each}
</svelte:head>

<div class="wrap">
	<p class="tag">Interní ukázka písem · texty jsou jen ilustrační</p>

	<h2 class="section">Nadpisy v Major Mono, strany v Offside</h2>
	<article class="panel major">
		<p class="xl">Co slíbila <b class="p">ODS</b> a jak pak hlasovala?</p>
		<p class="xl">
			<b class="p">ANO</b>, <b class="p">SPD</b> a <b class="p">Motoristé</b> na jedné stránce
		</p>
		<p class="lg">Sledujete <b class="p">Piráty</b>? Pošleme vám jejich hlasování.</p>
		<p class="lg">Kde se <b class="p">KDU-ČSL</b> a <b class="p">TOP 09</b> shodly a kde ne</p>
	</article>

	<h2 class="section">Nadpisy v Offside, strany v Major Mono</h2>
	<article class="panel offside">
		<p class="xl">Co slíbil <b class="p">STAN</b> a jak pak hlasoval?</p>
		<p class="xl">
			<b class="p">Piráti</b>, <b class="p">ODS</b> a <b class="p">TOP 09</b> na jedné stránce
		</p>
		<p class="lg">Sledujete <b class="p">Motoristy</b>? Pošleme vám jejich hlasování.</p>
		<p class="lg">Kde se <b class="p">ANO</b> a <b class="p">SPD</b> shodly a kde ne</p>
	</article>

	<h2 class="section">Delší článek</h2>
	<article class="panel">
		<p class="xl major">Jak číst hlasování ve Sněmovně</p>
		<div class="offside prose">
			<p>
				Každé hlasování má číslo, datum a výsledek. Z těch tří údajů ale nepoznáte to hlavní: o čem
				se vlastně rozhodovalo. Pod jedním názvem se často skrývá deset i více různých otázek. Jedna
				vrací zákon vládě, druhá ho zamítá, třetí ho jen posílá do dalšího výboru.
			</p>
			<p>
				Proto u každého hlasování nejdřív napíšeme, na co se poslanci opravdu ptali. Teprve potom
				ukážeme, jak hlasovaly strany, které sledujete. Jestli jste si vybrali
				<b class="p">ANO</b> a <b class="p">Piráty</b>, uvidíte <b class="p">ANO</b> a
				<b class="p">Piráty</b>. Jestli vás zajímá <b class="p">SPD</b>, <b class="p">STAN</b> nebo
				<b class="p">KDU-ČSL</b>, přehled se přizpůsobí.
			</p>
			<p class="lg major">
				<b class="p">ODS</b> i <b class="p">Motoristé</b> dostanou stejný metr
			</p>
			<p>
				Nikoho nehodnotíme a nikomu neradíme, koho volit. Vedle sebe dáme jen dvě věci: co strana
				napsala do svého programu a jak její poslanci hlasovali. Platí to pro
				<b class="p">TOP 09</b> stejně jako pro <b class="p">Motoristy</b>. U obojího najdete odkaz
				na zdroj, takže si všechno můžete ověřit.
			</p>
			<p>
				Někdy se poslanec splete a řekne to na mikrofon. Oficiální záznam se tím nezmění, a proto ho
				neměníme ani my. Jen k němu připíšeme poznámku, ať máte celý obrázek.
			</p>
		</div>
	</article>

	<h2 class="section">Delší text v Major Mono</h2>
	<article class="panel dark major">
		<p class="md">
			Vybrali jste si <b class="p">ANO</b>, <b class="p">ODS</b> a <b class="p">Piráty</b>. Každý
			týden, kdy Sněmovna zasedá, vám pošleme jeden e-mail.
		</p>
		<p class="md">
			Najdete v něm, o čem se hlasovalo, co strany slíbily a jak se rozhodly. Chcete přidat
			<b class="p">STAN</b> nebo <b class="p">KDU-ČSL</b>? Stačí jedno kliknutí.
		</p>
	</article>

	<h2 class="section">Úvod e-mailu</h2>
	<article class="panel">
		<p class="sm major">Týdenní přehled · schůze 34</p>
		<p class="lg offside">
			Dobrý den, tady je týden <b class="p">SPD</b>, <b class="p">STAN</b> a
			<b class="p">TOP 09</b>.
		</p>
		<div class="offside prose">
			<p>
				Tento týden se ve vašich tématech hlasovalo čtyřikrát. Dvakrát o rozpočtu, jednou o médiích
				a jednou o bydlení. Začneme tím, co se vás nejspíš dotkne nejdřív.
			</p>
			<p>
				Ke každému hlasování najdete, co k tématu slíbily <b class="p">SPD</b>,
				<b class="p">STAN</b>
				a <b class="p">TOP 09</b>. Když strana žádný konkrétní slib nemá, napíšeme to také.
			</p>
		</div>
	</article>

	<h2 class="section">Krátké texty a prvky</h2>
	<div class="pair">
		<article class="panel offside">
			<p class="md">Které strany chcete sledovat?</p>
			<ul class="chips">
				{#each PARTIES as party, i (party.slug)}
					<li class={['chip', { selected: i % 3 === 0 }]}><b class="p">{party.label}</b></li>
				{/each}
			</ul>
		</article>
		<article class="panel major">
			<p class="md">Které strany chcete sledovat?</p>
			<ul class="chips">
				{#each PARTIES as party, i (party.slug)}
					<li class={['chip', { selected: i % 3 === 0 }]}><b class="p">{party.label}</b></li>
				{/each}
			</ul>
		</article>
		<article class="panel offside">
			<p>Přidali jste <b class="p">KDU-ČSL</b>. Od příštího e-mailu ji uvidíte v přehledu.</p>
			<button type="button">Přestat sledovat <b class="p">ODS</b></button>
		</article>
		<article class="panel major">
			<p>Přidali jste <b class="p">Motoristy</b>. Od příštího e-mailu je uvidíte v přehledu.</p>
			<button type="button">Přestat sledovat <b class="p">ANO</b></button>
		</article>
	</div>
</div>

<style>
	.wrap {
		--f-major: 'Major Mono Display', monospace;
		--f-offside: Offside, sans-serif;
		display: flex;
		flex-direction: column;
		gap: 16px;
		max-width: 720px;
		margin: 0 auto;
		font-family: var(--f-offside);
		font-size: 17px;
		line-height: 1.6;
	}
	/* The surrounding text sets both fonts; .p (party name) always takes the opposite one. */
	.major {
		--opposite: var(--f-offside);
		font-family: var(--f-major);
	}
	.offside {
		--opposite: var(--f-major);
		font-family: var(--f-offside);
	}
	.p {
		font-family: var(--opposite);
		font-weight: 400;
		white-space: nowrap;
	}
	.tag {
		align-self: flex-start;
		margin: 0;
		padding: 4px 12px;
		border-radius: 999px;
		background: var(--highlight);
		color: var(--ink-strong);
		font-size: 14px;
	}
	.section {
		margin: 24px 0 0;
		font-family: var(--f-offside);
		font-size: 18px;
		font-weight: 400;
		line-height: 1.4;
		text-transform: none;
		color: var(--muted);
	}
	.panel {
		min-width: 0;
		padding: clamp(20px, 5vw, 32px);
		border-radius: 14px;
		background: var(--surface);
		font-size: 17px;
		line-height: 1.6;
	}
	.panel > :last-child,
	.prose > :last-child {
		margin-bottom: 0;
	}
	.dark {
		background: var(--ink);
		color: var(--surface);
	}
	.xl,
	.lg,
	.md {
		color: var(--ink-strong);
	}
	.dark .md {
		color: inherit;
	}
	.xl {
		margin: 0 0 24px;
		font-size: clamp(27px, 6vw, 38px);
		line-height: 1.25;
	}
	.lg {
		margin: 0 0 18px;
		font-size: clamp(21px, 4.5vw, 26px);
		line-height: 1.35;
	}
	.md {
		margin: 0 0 16px;
		font-size: 20px;
		line-height: 1.5;
	}
	.sm {
		margin: 0 0 12px;
		font-size: 16px;
		color: var(--acc);
	}
	.prose {
		font-size: 18px;
		line-height: 1.7;
	}
	.prose p {
		margin: 0 0 18px;
	}
	.prose .lg {
		margin: 30px 0 12px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
		gap: 16px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chip {
		padding: 6px 16px;
		border-radius: 999px;
		background: var(--panel);
	}
	.chip.selected {
		background: var(--ink);
		color: var(--surface);
	}
	button {
		padding: 12px 20px;
		border: 0;
		border-radius: 999px;
		background: var(--acc);
		color: var(--on-acc);
		font: inherit;
		line-height: 1.3;
		cursor: pointer;
	}
</style>
