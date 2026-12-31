<script lang="ts" module>
	// Material Symbols Sharp by Google (Apache 2.0), inlined so the page makes no extra request.
	const PATHS = {
		arrow: 'M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z',
		check: 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z',
		external:
			'M120-120v-720h360v80H200v560h560v-280h80v360H120Zm268-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z',
		mail: 'M80-160v-640h800v640H80Zm400-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z',
		lock: 'M160-80v-560h120v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h120v560H160Zm80-80h480v-400H240v400Zm240-120q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z'
	};
</script>

<script lang="ts">
	let { name, size = '1.2em' }: { name: keyof typeof PATHS; size?: string } = $props();
</script>

<svg viewBox="0 -960 960 960" width={size} height={size} fill="currentColor" aria-hidden="true">
	<path d={PATHS[name]} />
</svg>

<style>
	svg {
		display: inline-block;
		flex: none;
		vertical-align: -0.22em;
	}
</style>
