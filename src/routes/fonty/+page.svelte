<script lang="ts">
	// Dev-only font showcase. Fonts load from coolLabs Fonts (privacy-friendly Google Fonts mirror).
	// coolLabs serves only ONE family per request (unlike Google), so each font gets its own link.
	const FONT_FAMILIES = [
		'Cutive+Mono',
		'Major+Mono+Display',
		'Monoton',
		'Plaster',
		'Offside',
		'Varela+Round',
		'Kanit:wght@300;400;500;600'
	];
	const fontUrl = (family: string) =>
		`https://api.fonts.coollabs.io/css2?family=${family}&display=swap`;

	const futuristic = [
		{ name: 'Major Mono Display', note: 'monospace, jen malá písmena' },
		{ name: 'Cutive Mono', note: 'monospace, psací stroj' },
		{ name: 'Monoton', note: 'display, linkované' },
		{ name: 'Plaster', note: 'display, geometrické' }
	];
	const calm = [
		{ name: 'Varela Round', note: 'zaoblené, 1 řez' },
		{ name: 'Offside', note: 'oblé, mírně široké, 1 řez' },
		{ name: 'Kanit', note: 'geometrické, 9 řezů' }
	];

	const pangram = 'Příliš žluťoučký kůň úpěl ďábelské ódy.';
	const caps = 'ČŘŠŽÝÁÍÉŮĚŤĎŇ 0123456789 · 100 Kč';
	const body =
		'Pošleme vám, jak Sněmovna hlasovala o tématech, která vás zajímají. Srozumitelně, bez politické barvy a u každého tvrzení se zdrojem.';

	const combos = [
		{ head: 'Major Mono Display', text: 'Varela Round' },
		{ head: 'Major Mono Display', text: 'Offside' },
		{ head: 'Cutive Mono', text: 'Varela Round' },
		{ head: 'Cutive Mono', text: 'Offside' },
		{ head: 'Plaster', text: 'Varela Round' },
		{ head: 'Monoton', text: 'Varela Round' }
	];

	const ff = (name: string) => `font-family: '${name}', sans-serif`;
</script>

<svelte:head>
	<title>Písma · ukázka · 100 pro info</title>
	<link rel="preconnect" href="https://api.fonts.coollabs.io" crossorigin="anonymous" />
	{#each FONT_FAMILIES as family (family)}
		<link rel="stylesheet" href={fontUrl(family)} />
	{/each}
</svelte:head>

<div class="wrap">
	<p class="tag">Interní ukázka písem</p>

	<h2 class="section">Futuristická (nadpisy, čísla, štítky)</h2>
	{#each futuristic as f (f.name)}
		<article class="specimen">
			<p class="meta">{f.name} · {f.note}</p>
			<p class="big" style={ff(f.name)}>Víte, jak hlasoval váš poslanec?</p>
			<p class="mid" style={ff(f.name)}>{caps}</p>
			<p class="mid" style={ff(f.name)}>{pangram}</p>
		</article>
	{/each}

	<h2 class="section">Klidná (text, formuláře, tlačítka)</h2>
	{#each calm as f (f.name)}
		<article class="specimen">
			<p class="meta">{f.name} · {f.note}</p>
			<p class="big" style={ff(f.name)}>Víte, jak hlasoval váš poslanec?</p>
			<p class="text" style={ff(f.name)}>{body}</p>
			<p class="text small" style={ff(f.name)}>{pangram} {caps}</p>
		</article>
	{/each}

	<h2 class="section">Kombinace</h2>
	<div class="combos">
		{#each combos as c (c.head + c.text)}
			<article class="mock">
				<p class="meta">{c.head} + {c.text}</p>
				<p class="eyebrow" style={ff(c.head)}>předplatné, které vám něco pošle</p>
				<h3 style={ff(c.head)}>Víte, jak hlasoval váš poslanec?</h3>
				<p class="text" style={ff(c.text)}>{body}</p>
				<div class="vote" style={ff(c.text)}>
					<span class="chip" style={ff(c.head)}>schůze 34 · č. 287</span>
					<strong>Zrušení poplatků za ČT a ČRo</strong>
					<span class="muted">24. 10. 2026 · Média, kultura a sport</span>
				</div>
				<div class="row" style={ff(c.text)}>
					<button type="button" class="primary">Ukažte mi můj přehled</button>
					<span class="price" style={ff(c.head)}>100 Kč / měsíc</span>
				</div>
			</article>
		{/each}
	</div>
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.tag {
		align-self: flex-start;
		margin: 0;
		padding: 4px 12px;
		border-radius: 999px;
		background: var(--highlight);
		color: var(--ink-strong);
		font-size: 13px;
	}
	.section {
		margin: 24px 0 0;
		font: 600 14px/1.4 var(--sans);
		text-transform: uppercase;
		letter-spacing: 1px;
		color: var(--muted);
	}
	.specimen,
	.mock {
		padding: 20px 24px;
		border-radius: 14px;
		background: var(--surface);
		box-shadow: 0 1px 0 var(--line);
	}
	.meta {
		margin: 0 0 10px;
		font: 500 12px/1.4 var(--sans);
		color: var(--muted);
	}
	.big {
		margin: 0 0 8px;
		font-size: 34px;
		line-height: 1.15;
		color: var(--ink-strong);
	}
	.mid {
		margin: 0 0 4px;
		font-size: 20px;
		color: var(--ink);
	}
	.text {
		margin: 0 0 8px;
		font-size: 17px;
		line-height: 1.6;
	}
	.small {
		font-size: 14px;
		color: var(--muted);
	}
	.combos {
		display: grid;
		gap: 16px;
	}
	.eyebrow {
		margin: 0 0 6px;
		font-size: 13px;
		color: var(--acc);
		letter-spacing: 0.5px;
	}
	.mock h3 {
		margin: 0 0 12px;
		font-weight: 400;
		font-size: 32px;
		line-height: 1.15;
		color: var(--ink-strong);
	}
	.vote {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 12px 0;
		padding: 14px 16px;
		border-radius: 10px;
		background: var(--panel);
	}
	.chip {
		align-self: flex-start;
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--surface);
		font-size: 13px;
	}
	.muted {
		font-size: 14px;
		color: var(--muted);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
	}
	.primary {
		padding: 12px 22px;
		border: 0;
		border-radius: 999px;
		background: var(--acc);
		color: var(--on-acc);
		font: inherit;
		font-size: 16px;
		cursor: pointer;
	}
	.price {
		font-size: 20px;
		color: var(--ink-strong);
	}
</style>
