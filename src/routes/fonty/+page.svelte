<script lang="ts">
	// Dev-only font showcase. Fonts load from coolLabs Fonts (privacy-friendly Google Fonts mirror).
	// coolLabs serves only ONE family per request (unlike Google), so each font gets its own link.
	const FONT_FAMILIES = ['Offside', 'Major+Mono+Display', 'Monofett', 'Nova+Mono'];
	const fontUrl = (family: string) =>
		`https://api.fonts.coollabs.io/css2?family=${family}&display=swap`;

	const DISPLAY = ['Major Mono Display', 'Monofett', 'Nova Mono'];
	const SIZES = [48, 32, 24, 18, 14];

	const headline = 'Víte, jak hlasoval váš poslanec?';
	const pangram = 'Příliš žluťoučký kůň úpěl ďábelské ódy.';
	const caps = 'ČŘŠŽÝÁÍÉŮĚŤĎŇ 0123456789 · 100 Kč';
	const body =
		'Pošleme vám, jak Sněmovna hlasovala o tématech, která vás zajímají. Srozumitelně, bez politické barvy a u každého tvrzení se zdrojem.';

	const ff = (name: string) => `font-family: '${name}', sans-serif`;
</script>

<svelte:head>
	<title>Písma · ukázka · 100 pro info</title>
	<link rel="preconnect" href="https://api.fonts.coollabs.io" crossorigin="anonymous" />
	{#each FONT_FAMILIES as family (family)}
		<link rel="stylesheet" href={fontUrl(family)} />
	{/each}
</svelte:head>

{#snippet mock(font: string, lower: boolean)}
	{@const cased = (text: string) => (lower ? text.toLowerCase() : text)}
	<article class="mock">
		<p class="meta">{font} + Offside · {lower ? 'malá písmena' : 'běžný zápis'}</p>
		<p class="logo" style={ff(font)}>{cased('100 pro info')}</p>
		<h3 style={ff(font)}>{cased(headline)}</h3>
		<p class="text">{body}</p>
		<div class="vote">
			<span class="chip" style={ff(font)}>{cased('Schůze 34 · č. 287')}</span>
			<span class="vote-title">Zrušení poplatků za ČT a ČRo</span>
			<span class="muted">24. 10. 2026 · Média, kultura a sport</span>
		</div>
		<p class="price" style={ff(font)}>{cased('100 Kč / měsíc')}</p>
		<div class="row">
			<input type="email" placeholder="vas@email.cz" aria-label="E-mail (ukázka)" />
			<button type="button">Ukažte mi můj přehled</button>
		</div>
	</article>
{/snippet}

<div class="wrap">
	<p class="tag">Interní ukázka písem</p>

	<h2 class="section">Kombinace s Offside</h2>
	{#each DISPLAY as font (font)}
		{@render mock(font, false)}
		{@render mock(font, true)}
	{/each}

	<h2 class="section">Čitelnost podle velikosti</h2>
	{#each [...DISPLAY, 'Offside'] as font (font)}
		<article class="specimen">
			<p class="meta">{font}</p>
			{#each SIZES as size (size)}
				<p class="step">
					<span class="size">{size} px</span>
					<span style="{ff(font)}; font-size: {size}px">{headline}</span>
				</p>
			{/each}
			<p class="mid" style={ff(font)}>{caps}</p>
			<p class="mid" style={ff(font)}>{pangram}</p>
		</article>
	{/each}
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		gap: 16px;
		font-family: Offside, sans-serif;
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
		font:
			400 20px/1.4 Offside,
			sans-serif;
		text-transform: none;
		color: var(--muted);
	}
	.specimen,
	.mock {
		padding: 24px;
		border-radius: 14px;
		background: var(--surface);
		overflow-wrap: anywhere;
	}
	.meta {
		margin: 0 0 14px;
		font-size: 14px;
		color: var(--muted);
	}
	.logo {
		margin: 0 0 20px;
		font-size: 26px;
		line-height: 1.2;
		color: var(--acc);
	}
	.mock h3 {
		margin: 0 0 14px;
		font-weight: 400;
		font-size: clamp(28px, 6vw, 38px);
		line-height: 1.2;
		text-transform: none;
		color: var(--ink-strong);
	}
	.text {
		margin: 0;
		font-size: 17px;
		line-height: 1.65;
	}
	.vote {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 18px 0;
		padding: 14px 16px;
		border-radius: 10px;
		background: var(--panel);
	}
	.chip {
		align-self: flex-start;
		padding: 3px 12px;
		border-radius: 999px;
		background: var(--surface);
		font-size: 15px;
	}
	.vote-title {
		font-size: 19px;
		color: var(--ink-strong);
	}
	.muted {
		font-size: 15px;
		color: var(--muted);
	}
	.price {
		margin: 0 0 14px;
		font-size: 26px;
		color: var(--ink-strong);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.row input,
	.row button {
		padding: 12px 20px;
		border-radius: 999px;
		font:
			400 17px/1.3 Offside,
			sans-serif;
	}
	.row input {
		flex: 1 1 200px;
		min-width: 0;
		border: 1.5px solid var(--line-strong);
		background: var(--surface);
		color: var(--ink);
	}
	.row button {
		border: 0;
		background: var(--acc);
		color: var(--on-acc);
		cursor: pointer;
	}
	.step {
		display: flex;
		align-items: baseline;
		gap: 14px;
		margin: 0 0 10px;
		line-height: 1.2;
		color: var(--ink-strong);
	}
	.size {
		flex: 0 0 44px;
		font-size: 13px;
		color: var(--muted);
	}
	.mid {
		margin: 10px 0 0;
		font-size: 22px;
		line-height: 1.4;
	}
</style>
