<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>Návrhy vzhledu · 100proinfo.cz</title>
	<meta name="robots" content="noindex" />
	<link rel="stylesheet" href="https://api.fonts.coollabs.io/css2?family=Monoton&display=swap" />
	<link
		rel="stylesheet"
		href="https://api.fonts.coollabs.io/css2?family=Commissioner:wght@400..600&display=swap"
	/>
</svelte:head>

<main>
	<h1>100proinfo.cz</h1>
	<p>Šest návrhů vzhledu. Formuláře v nich nic neodesílají.</p>
	<ul>
		<li><a href={resolve('/navrhy/klid')}>Klid</a> Petrona a Commissioner</li>
		<li>
			<a href={resolve('/navrhy/razance')}>Razance</a> Special Gothic Expanded One a Finlandica Text
		</li>
		<li><a href={resolve('/navrhy/hlasovani')}>Hlasování</a> Handjet a Onest</li>
		<li><a href={resolve('/navrhy/dopis')}>Dopis</a> Sofia Sans, rez, šalvěj a hnědá</li>
		<li>
			<a href={resolve('/navrhy/razance-gruvbox')}>Razance v Gruvboxu</a> návrh 2 v našich dřívějších
			barvách
		</li>
		<li><a href={resolve('/navrhy/listy')}>Listy</a> Familjen Grotesk, three.js</li>
		<!-- <li><a href={resolve('/navrhy/loga')}>Loga</a> pět kreslených a pět z písma</li> -->
	</ul>
</main>

<style>
	main {
		min-height: 100vh;
		padding: clamp(32px, 8vw, 100px);
		background: #fff;
		color: #222;
		font:
			19px/1.6 'Commissioner',
			sans-serif;
	}
	h1 {
		color: #222;
		font:
			400 clamp(32px, 8vw, 64px) / 1.2 'Monoton',
			sans-serif;
	}
	ul {
		display: grid;
		gap: 32px;
		padding: 0;
		margin: 56px 0 0;
		list-style: none;
	}
	a {
		display: block;
		color: #222;
		font-size: 32px;
	}
</style>
