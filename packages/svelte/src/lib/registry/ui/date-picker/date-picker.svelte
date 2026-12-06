<script lang="ts">
	import { DateFormatter, getLocalTimeZone, type DateValue } from "@internationalized/date";
	import IconPlaceholder from "$lib/components/icon-placeholder/icon-placeholder.svelte";
	import { cn } from "$lib/utils.js";
	import { Button } from "$lib/registry/ui/button/index.js";
	import type { Elevation } from "$lib/registry/ui/elevation/index.js";
	import { Calendar } from "$lib/registry/ui/calendar/index.js";
	import * as Popover from "$lib/registry/ui/popover/index.js";

	// Date Picker = composition, not a component: Popover + outline Button + Calendar.
	let {
		ref = $bindable(null),
		value = $bindable(),
		defaultValue,
		onValueChange,
		placeholder = "Pick a date",
		locale = "en-US",
		disabled = false,
		elevation = "auto",
		class: className,
	}: {
		ref?: HTMLButtonElement | null;
		value?: DateValue;
		defaultValue?: DateValue;
		onValueChange?: (value: DateValue | undefined) => void;
		placeholder?: string;
		locale?: string;
		disabled?: boolean;
		/** ✦ depth; forwarded to the trigger button and the calendar. */
		elevation?: Elevation;
		class?: string;
	} = $props();

	let open = $state(false);

	// uncontrolled start value (`bind:value` still wins once it is set)
	// svelte-ignore state_referenced_locally
	if (value === undefined && defaultValue !== undefined) value = defaultValue;

	const formatter = $derived(new DateFormatter(locale, { dateStyle: "long" }));
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button
				bind:ref
				variant="outline"
				{elevation}
				{disabled}
				data-empty={!value}
				class={cn(
					"w-[240px] justify-start text-start font-normal data-[empty=true]:text-muted-foreground",
					className
				)}
				{...props}
				data-slot="date-picker"
			>
				<IconPlaceholder
					lucide="CalendarIcon"
					tabler="IconCalendar"
					hugeicons="CalendarIcon"
					phosphor="CalendarBlankIcon"
					remixicon="RiCalendarLine"
				/>
				{value ? formatter.format(value.toDate(getLocalTimeZone())) : placeholder}
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-auto p-0" align="start">
		<Calendar
			type="single"
			bind:value
			captionLayout="dropdown"
			{locale}
			{elevation}
			onValueChange={(next) => {
				onValueChange?.(next);
				open = false;
			}}
		/>
	</Popover.Content>
</Popover.Root>
