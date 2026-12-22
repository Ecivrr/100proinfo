<script lang="ts">
	import { asset } from '$app/paths';

	// Official banners from GoPay, stored in static/payment/.
	const LOGOS = [
		{ src: 'payment/visa.svg', alt: 'Visa' },
		{ src: 'payment/mastercard.svg', alt: 'Mastercard' },
		{ src: 'payment/maestro.svg', alt: 'Maestro' },
		{ src: 'payment/apple-pay.svg', alt: 'Apple Pay' },
		{ src: 'payment/google-pay.svg', alt: 'Google Pay' }
	] as const;
</script>

<div class="payment-logos">
	<img class="gopay" src={asset('payment/gopay.svg')} alt="GoPay" height="24" />
	<ul aria-label="Přijímané platební metody">
		{#each LOGOS as logo (logo.src)}
			<li><img src={asset(logo.src)} alt={logo.alt} height="28" /></li>
		{/each}
	</ul>
</div>

<style>
	.payment-logos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	img {
		display: block;
		width: auto;
	}
</style>
