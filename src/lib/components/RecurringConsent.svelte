<script lang="ts">
	import { resolve } from '$app/paths';

	// GoPay requires this consent wherever a recurring payment starts.
	let { checked = $bindable(false) }: { checked?: boolean } = $props();
</script>

<label class="check">
	<input type="checkbox" name="recurringConsent" required bind:checked />
	<span>
		Souhlasím s opakovanou platbou <strong>100 Kč měsíčně</strong> za předplatné Stovka, strhávanou
		z mé platební karty jednou měsíčně až do zrušení, a s tím, že GoPay s.r.o. uloží mé platební
		údaje pro účely těchto opakovaných plateb. Souhlasím s
		<a href={resolve('/obchodni-podminky')} target="_blank">obchodními podmínkami</a> a beru na
		vědomí
		<a href={resolve('/zasady-ochrany-osobnich-udaju')} target="_blank">
			zásady ochrany osobních údajů
		</a>.
	</span>
</label>
