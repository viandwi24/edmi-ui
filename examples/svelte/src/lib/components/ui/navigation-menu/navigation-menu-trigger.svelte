<script lang="ts" module>
	import { tv } from "tailwind-variants";
	import { cn } from "#lib/utils.js";

	export const navigationMenuTriggerStyle = tv({
		base: "group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-md px-3 text-[13.5px] font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-accent data-[state=open]:text-foreground",
	});
</script>

<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from "bits-ui";
	import CaretDownIcon from 'phosphor-svelte/lib/CaretDown';
	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: NavigationMenuPrimitive.TriggerProps = $props();
</script>

<NavigationMenuPrimitive.Trigger
	bind:ref
	data-slot="navigation-menu-trigger"
	class={cn(navigationMenuTriggerStyle(), "group", className)}
	{...restProps}
>
	{@render children?.()}
	<CaretDownIcon class="relative top-px ms-1 size-3 transition duration-300 group-data-[state=open]/navigation-menu-trigger:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
</NavigationMenuPrimitive.Trigger>
