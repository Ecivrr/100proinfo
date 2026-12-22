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
		<p class="label">Klíčová hlasování</p>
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
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 14px;
		border-radius: 24px;
		background: var(--panel);
	}
	.badge,
	.note {
		margin: 0;
		padding: 4px 10px;
		font-size: 16px;
		color: var(--muted);
	}
	section {
		padding: 20px;
		border-radius: var(--r-md);
		background: var(--surface);
	}
	.label {
		margin-bottom: 6px;
		color: var(--acc);
	}
	.meta {
		margin: 0 0 8px;
		font-size: 15px;
		color: var(--muted);
	}
	p {
		margin: 0 0 8px;
	}
	.placeholder {
		margin: 0;
		color: var(--muted);
	}
	article + article {
		margin-top: 24px;
	}
	.locked {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		font-size: 15px;
		color: var(--muted);
	}
	.bar {
		display: block;
		width: 120px;
		height: 14px;
		border-radius: var(--r-pill);
		background: var(--line-strong);
	}
</style>
