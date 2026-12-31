<main>
	<h1>Nic tu neni</h1>
</main>

<!-- <script lang="ts">
	import Fajfka from '#lib/components/loga/Fajfka.svelte';
	import Hlasy from '#lib/components/loga/Hlasy.svelte';
	import Oci from '#lib/components/loga/Oci.svelte';
	import Rez from '#lib/components/loga/Rez.svelte';
	import Znamka from '#lib/components/loga/Znamka.svelte';
	import { resolve } from '$app/paths';

	const DRAWN = [
		{ name: 'Fajfka', Logo: Fajfka, idea: 'Zaškrtnutá nula, jako na hlasovacím lístku.' },
		{ name: 'Oči', Logo: Oci, idea: 'Dvě nuly se dívají. Poslanci jsou pod dohledem.' },
		{ name: 'Hlasy', Logo: Hlasy, idea: 'Každé kolečko hlasuje: pro, proti, zdržel se, pro.' },
		{
			name: 'Známka',
			Logo: Znamka,
			idea: 'Stovka jako poštovní známka. Platíte a něco vám přijde.'
		},
		{ name: 'Řez', Logo: Rez, idea: 'Rovné tahy a jeden čistý řez.' }
	];
	const FONTS = [
		{ name: 'Unbounded', weight: 800, scale: 0.86, idea: 'Široké, moderní, klidné.' },
		{ name: 'Bagel Fat One', weight: 400, scale: 1.2, idea: 'Kulaté a přátelské.' },
		{
			name: 'Caprasimo',
			weight: 400,
			scale: 1.14,
			idea: 'Teplé, trochu retro, jako titulek v novinách.'
		},
		{ name: 'Climate Crisis', weight: 400, scale: 0.74, idea: 'Nejhlasitější z pětice.' },
		{
			name: 'Big Shoulders Stencil',
			weight: 900,
			scale: 1.36,
			idea: 'Šablona, jako razítko z úřadu.'
		}
	];
	const href = ({ name, weight }: (typeof FONTS)[number]) =>
		`https://api.fonts.coollabs.io/css2?family=${name.replaceAll(' ', '+')}${weight === 400 ? '' : `:wght@${weight}`}&display=swap`;
</script>

<svelte:head>
	<title>Loga · 100proinfo.cz</title>
	<meta name="robots" content="noindex" />
	{#each FONTS as font (font.name)}
		<link rel="stylesheet" href={href(font)} />
	{/each}
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Familjen+Grotesk:wght@400..700&display=swap"
	/>
</svelte:head>

{#snippet word(font: (typeof FONTS)[number])}
	<span
		class="word"
		style:font-family="'{font.name}', sans-serif"
		style:font-weight={font.weight}
		style:--scale={font.scale}
	>
		100proinfo.cz
	</span>
{/snippet}

<main>
	<p><a href={resolve('/navrhy')}>Zpět na návrhy</a></p>
	<h1>Deset log</h1>

	<h2>Kreslená</h2>
	{#each DRAWN as { name, Logo, idea }, i (name)}
		<section>
			<div class="note">
				<h3>{i + 1}. {name}</h3>
				<p>{idea}</p>
			</div>
			<div class="big"><Logo /></div>
			<div class="small"><Logo /></div>
			<div class="small dark"><Logo /></div>
		</section>
	{/each}

	<h2>Z písma</h2>
	{#each FONTS as font, i (font.name)}
		<section>
			<div class="note">
				<h3>{i + 6}. {font.name}</h3>
				<p>{font.idea}</p>
			</div>
			<div class="big">{@render word(font)}</div>
			<div class="small">{@render word(font)}</div>
			<div class="small dark">{@render word(font)}</div>
		</section>
	{/each}
</main>

<style>
	main {
		min-height: 100vh;
		padding: 32px clamp(20px, 3.6vw, 80px) 96px;
		background: #fff;
		color: #391b17;
		font-family: 'Familjen Grotesk', sans-serif;
		font-size: 18px;
		line-height: 1.45;
	}
	h1,
	h2,
	h3,
	p {
		margin: 0;
		color: inherit;
		font-family: 'Familjen Grotesk', sans-serif;
		letter-spacing: 0;
	}
	h1 {
		margin-top: 24px;
		font-size: clamp(40px, 6vw, 64px);
		font-weight: 600;
		line-height: 1.1;
	}
	h2 {
		margin: 72px 0 24px;
		font-size: 28px;
		font-weight: 600;
	}
	h3 {
		font-size: 20px;
		font-weight: 600;
	}
	a {
		color: inherit;
	}
	.note p {
		max-width: 30ch;
		color: #72554e;
	}
	section {
		display: grid;
		gap: 20px;
		padding-bottom: 56px;
	}
	.big,
	.small {
		display: grid;
		align-items: center;
		justify-items: start;
		min-width: 0;
		border-radius: 8px;
	}
	.big {
		--size: clamp(38px, 11.4vw, 82px);
		padding: clamp(28px, 5vw, 64px) clamp(16px, 4vw, 56px);
		background: #edf2f0;
		--logo-paper: #edf2f0;
	}
	.big :global(svg) {
		width: 100%;
		max-width: 660px;
		height: auto;
	}
	.small {
		--size: 25px;
		padding: 20px 24px;
		box-shadow: inset 0 0 0 1px #d5dfdb;
	}
	.small :global(svg) {
		width: auto;
		max-width: 100%;
		height: 38px;
	}
	.dark {
		background: #391b17;
		color: #fff;
		box-shadow: none;
		--logo-paper: #391b17;
		--logo-accent: #ef8a4e;
	}
	.word {
		font-size: calc(var(--size) * var(--scale));
		line-height: 1.2;
		white-space: nowrap;
	}
	@media (max-width: 700px) {
		.big {
			--size: 9.6vw;
		}
	}
	@media (min-width: 1000px) {
		section {
			grid-template-columns: 250px minmax(0, 1fr) 300px;
			grid-template-rows: 1fr 1fr;
		}
		.note,
		.big {
			grid-row: 1 / 3;
		}
		.small {
			grid-column: 3;
		}
	}
</style>
-->
