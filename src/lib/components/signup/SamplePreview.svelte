<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { SAMPLE_VOTES } from '#lib/sample-votes.ts';
	import { TOPICS, type Topic } from '#lib/topics.ts';

	let { topics }: { topics: Topic[] } = $props();

	const isMine = (slug: string) => topics.some((t) => t.slug === slug);
	const label = (slug: string) => TOPICS.find((t) => t.slug === slug)?.label;

	// Votes on the picked topics first, then others, three at most.
	const votes = $derived(
		[
			...SAMPLE_VOTES.filter((v) => isMine(v.topic)),
			...SAMPLE_VOTES.filter((v) => !isMine(v.topic))
		].slice(0, 3)
	);
	const missing = $derived(topics.some((t) => !SAMPLE_VOTES.some((v) => v.topic === t.slug)));
</script>

<div class="votes">
	{#each votes as vote (vote.pspUrl)}
		<article>
			<p class={['topic', { mine: isMine(vote.topic) }]}>{label(vote.topic)}</p>
			<h3>{vote.title}</h3>
			<p>{vote.summary}</p>
			<p class="result">
				{#if vote.key}
					<Icon name="lock" /> Výsledek je ve Stovce
				{:else}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external psp.cz link -->
					<a href={vote.pspUrl} target="_blank" rel="noopener noreferrer">
						Kdo byl pro a kdo proti <Icon name="external" />
					</a>
				{/if}
			</p>
		</article>
	{/each}
</div>
<p class="note">
	Skutečná hlasování z října 2026.
	{#if missing}K některým vašim tématům ukázku zatím nemáme.{/if}
</p>

<style>
	.votes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 10px;
	}
	article {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 32px 28px;
		background: var(--surface);
		font-size: 18px;
	}
	.topic {
		margin-bottom: 20px;
		padding: 5px 12px;
		background: var(--panel);
		font-size: 16px;
		font-weight: 700;
	}
	.mine {
		background: var(--acc);
		color: var(--on-acc);
	}
	.result {
		margin: auto 0 0;
		padding-top: 12px;
		font-weight: 700;
	}
	.note {
		margin: 24px 0 0;
		color: var(--muted);
	}
</style>
