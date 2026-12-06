<script lang="ts">
	import ArrowRightIcon from "phosphor-svelte/lib/ArrowRight";
	import PlusIcon from "phosphor-svelte/lib/Plus";
	import { Button } from "@edmi-svelte/ui/button";
</script>

<div class="flex flex-wrap items-center gap-3">
	<Button>Join index</Button>
	<Button variant="secondary">Secondary</Button>
	<Button variant="outline">Outline</Button>
	<Button variant="ghost">Ghost</Button>
	<Button variant="destructive">Delete</Button>
	<Button variant="link">Link</Button>
	<Button variant="brand">
		Continue
		<ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
	</Button>
	<Button size="sm">
		<PlusIcon aria-hidden="true" data-icon="inline-start" />
		Create
	</Button>
	<Button size="icon" variant="outline" aria-label="Add">
		<PlusIcon aria-hidden="true" />
	</Button>
</div>
