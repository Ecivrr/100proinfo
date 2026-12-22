<script lang="ts">
	import type { Snippet } from 'svelte';
	import { PARTIES } from '#lib/parties.ts';

	// Dev-only font showcase. Offside for text; Major Mono Display vs. Megrim for display.
	// Fonts load from coolLabs Fonts (privacy-friendly Google Fonts mirror), which serves only
	// ONE family per request (unlike Google), so each font gets its own link.
	const FONT_FAMILIES = ['Offside', 'Major+Mono+Display', 'Megrim'];
	const fontUrl = (family: string) =>
		`https://api.fonts.coollabs.io/css2?family=${family}&display=swap`;

	const VARIANTS = [
		{ key: 'a', display: 'major', names: 'display', title: 'A · Major Mono, strany v Major Mono' },
		{ key: 'b', display: 'major', names: 'offside', title: 'B · Major Mono, strany v Offside' },
		{ key: 'c', display: 'megrim', names: 'display', title: 'C · Megrim, strany v Megrim' },
		{ key: 'd', display: 'megrim', names: 'offside', title: 'D · Megrim, strany v Offside' }
	];
	const SIZES = [40, 28, 20, 16];
</script>

<svelte:head>
	<title>Písma · ukázka · 100 pro info</title>
	<link rel="preconnect" href="https://api.fonts.coollabs.io" crossorigin="anonymous" />
	{#each FONT_FAMILIES as family (family)}
		<link rel="stylesheet" href={fontUrl(family)} />
	{/each}
</svelte:head>

{#snippet pair(title: string, example: Snippet)}
	<h2 class="section">{title}</h2>
	<div class="pair">
		{#each VARIANTS as variant (variant.key)}
			<article class={['panel', variant.display, `names-${variant.names}`]}>
				<p class="meta">{variant.title}</p>
				{@render example()}
			</article>
		{/each}
	</div>
{/snippet}

{#snippet headlines()}
	<p class="headline">Víte, jak hlasoval váš poslanec? <span class="name">ANO, ČT</span></p>
	<p class="headline">
		Co slíbila <span class="name">ODS</span> a co <span class="name">STAN</span>?
	</p>
	<p class="headline">
		<span class="name">KDU-ČSL</span> a <span class="name">TOP 09</span> ve Sněmovně
	</p>
{/snippet}

{#snippet picker()}
	<p class="subhead">Které strany chcete sledovat?</p>
	<ul class="chips">
		{#each PARTIES as party, i (party.slug)}
			<li class={['chip', 'name', { selected: i % 3 === 0 }]}>{party.label}</li>
		{/each}
	</ul>
{/snippet}

{#snippet card()}
	<p class="subhead">Schůze 34 · č. 287</p>
	<p class="vote-title">Zrušení poplatků za ČT a ČRo</p>
	<ul class="rows">
		{#each PARTIES as party (party.slug)}
			<li><span class="name">{party.label}</span><span class="muted">jak hlasovali</span></li>
		{/each}
	</ul>
{/snippet}

{#snippet sentence()}
	<p class="text">
		Vybrali jste si strany <span class="name">ANO</span>, <span class="name">Piráti</span> a
		<span class="name">Motoristé</span>. U každého hlasování uvidíte, co slíbily a jak hlasovaly.
	</p>
{/snippet}

<div class="wrap">
	<p class="tag">Interní ukázka písem · data jsou jen ilustrační</p>

	{@render pair('Nadpisy', headlines)}
	{@render pair('Výběr stran', picker)}
	{@render pair('Karta hlasování', card)}
	{@render pair('V textu', sentence)}

	<h2 class="section">Všechny strany podle velikosti</h2>
	<div class="pair">
		{#each VARIANTS as variant (variant.key)}
			<article class={['panel', variant.display, `names-${variant.names}`]}>
				<p class="meta">{variant.title}</p>
				{#each SIZES as size (size)}
					<p class="size">{size} px</p>
					<p class="ladder" style="font-size: {size}px">
						{#each PARTIES as party (party.slug)}
							<span class="name">{party.label}</span>
						{/each}
					</p>
				{/each}
			</article>
		{/each}
	</div>
</div>

<style>
	.wrap {
		--offside: Offside, sans-serif;
		display: flex;
		flex-direction: column;
		gap: 16px;
		font-family: var(--offside);
	}
	.major {
		--display-font: 'Major Mono Display', monospace;
	}
	.megrim {
		--display-font: Megrim, sans-serif;
	}
	.names-display .name {
		font-family: var(--display-font);
	}
	.names-offside .name {
		font-family: var(--offside);
	}
	.name {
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
		font-family: var(--offside);
		font-size: 20px;
		font-weight: 400;
		line-height: 1.4;
		text-transform: none;
		color: var(--muted);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
		gap: 16px;
	}
	.panel {
		min-width: 0;
		padding: 22px;
		border-radius: 14px;
		background: var(--surface);
	}
	.panel > :last-child {
		margin-bottom: 0;
	}
	.meta,
	.size {
		margin: 0 0 14px;
		font-size: 14px;
		color: var(--muted);
	}
	.size {
		margin: 18px 0 4px;
	}
	.headline {
		margin: 0 0 20px;
		font-family: var(--display-font);
		font-size: 27px;
		line-height: 1.3;
		color: var(--ink-strong);
	}
	.subhead {
		margin: 0 0 12px;
		font-family: var(--display-font);
		font-size: 19px;
		line-height: 1.35;
		color: var(--ink-strong);
	}
	.vote-title {
		margin: 0 0 12px;
		font-size: 18px;
	}
	.text {
		margin: 0;
		font-size: 17px;
		line-height: 1.7;
	}
	.chips,
	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chip {
		padding: 8px 16px;
		border-radius: 999px;
		background: var(--panel);
		font-size: 17px;
	}
	.chip.selected {
		background: var(--ink);
		color: var(--surface);
	}
	.rows li {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
		padding: 9px 0;
		border-top: 1px solid var(--line);
		font-size: 18px;
	}
	.muted {
		font-size: 15px;
		color: var(--muted);
	}
	.ladder {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 18px;
		margin: 0;
		line-height: 1.35;
		color: var(--ink-strong);
	}
</style>
