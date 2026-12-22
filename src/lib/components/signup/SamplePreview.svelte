<script lang="ts">
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import type { Topic } from '#lib/topics.ts';

	let { topics }: { topics: Topic[] } = $props();

	const shown = $derived(
		topics.slice(0, 3).map((topic) => ({
			topic,
			vote: SAMPLE_VOTES.find((v) => v.topic === topic.slug && !v.key)
		}))
	);
	const keyVotes = SAMPLE_VOTES.filter((v) => v.key);
</script>

<div class="preview">
	<p class="badge">Zdarma · ukázka</p>

	{#each shown as { topic, vote } (topic.slug)}
		<section class="topic">
			<p class="label">{topic.label}</p>
			{#if vote}
				<h3>{vote.title}</h3>
				<p class="meta">{vote.date} · schůze {vote.session}, hlasování č. {vote.number}</p>
				<p>{vote.summary}</p>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
				<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
					Výsledek a hlasy klubů na psp.cz →
				</a>
			{:else}
				<p class="placeholder">Ukázku pro toto téma doplníme z dat Sněmovny.</p>
			{/if}
		</section>
	{/each}

	<section class="key">
		<p class="label key-label">Klíčová hlasování</p>
		{#each keyVotes as vote (vote.pspUrl)}
			<article>
				<h3>{vote.title}</h3>
				<p class="meta">{vote.date} · schůze {vote.session}, hlasování č. {vote.number}</p>
				<p>{vote.summary}</p>
				<div class="locked">
					<span class="bar" aria-hidden="true"></span>
					<span>Výsledek a hlasy klubů uvidíte ve Stovce.</span>
				</div>
			</article>
		{/each}
	</section>

	<p class="note">Sliby vs. čin: verdikt uvidíte ve Stovce.</p>
</div>

<style>
	.preview {
		border: var(--border);
		background: var(--white);
	}
	.badge {
		margin: 0;
		padding: 8px 16px;
		background: var(--ink);
		color: var(--white);
		font: 600 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
	}
	section {
		padding: 16px;
		border-top: 1px solid var(--line);
	}
	.badge + section {
		border-top: 0;
	}
	.label {
		margin: 0 0 6px;
		font: 600 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
		color: var(--muted);
	}
	h3 {
		margin: 0 0 4px;
		font: 700 17px/1.3 var(--sans);
	}
	.meta {
		margin: 0 0 8px;
		font: 12px/1.4 var(--mono);
		color: var(--muted);
	}
	p {
		margin: 0 0 8px;
		line-height: 1.5;
	}
	a {
		color: var(--ink);
		font: 600 13px/1.4 var(--mono);
		text-decoration-color: var(--acc);
		text-decoration-thickness: 2px;
	}
	.placeholder {
		margin: 0;
		padding: 12px;
		background: var(--paper);
		color: var(--muted);
		font-style: italic;
	}
	.key {
		border-top: var(--border);
		background: var(--paper);
	}
	.key-label {
		color: var(--ink);
	}
	article {
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
	}
	article:last-child {
		border-bottom: 0;
	}
	.locked {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		font: 12px/1.4 var(--mono);
	}
	.bar {
		display: block;
		width: 140px;
		height: 14px;
		background: var(--ink);
	}
	.note {
		margin: 0;
		padding: 12px 16px;
		border-top: var(--border);
		font: 600 12px/1.4 var(--mono);
		letter-spacing: 1.4px;
		text-transform: uppercase;
	}
</style>
