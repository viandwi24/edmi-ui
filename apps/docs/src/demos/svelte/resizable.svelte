<script lang="ts">
	import * as Resizable from "@edmi-svelte/ui/resizable";

	const pane = "flex h-full items-center justify-center text-sm text-muted-foreground";
</script>

<div class="flex w-full shrink-0 flex-col gap-6">
	<div class="h-[180px] w-full max-w-md">
	<Resizable.PanelGroup
		direction="horizontal"
		class="rounded-xl border border-border bg-card"
	>
		<Resizable.Panel defaultSize={60}>
			<div class={pane}>Chart</div>
		</Resizable.Panel>
		<Resizable.Handle withHandle />
		<Resizable.Panel defaultSize={40}>
			<div class={pane}>Order book</div>
		</Resizable.Panel>
	</Resizable.PanelGroup>
	</div>
	<div class="h-[220px] w-full max-w-md">
	<Resizable.PanelGroup
		direction="horizontal"
		class="rounded-xl border border-border bg-card"
	>
		<Resizable.Panel defaultSize={30}>
			<div class={pane}>Sidebar</div>
		</Resizable.Panel>
		<Resizable.Handle withHandle />
		<Resizable.Panel defaultSize={70}>
			<Resizable.PanelGroup direction="vertical" class="h-full">
				<Resizable.Panel defaultSize={60}>
					<div class={pane}>Editor</div>
				</Resizable.Panel>
				<Resizable.Handle withHandle />
				<Resizable.Panel defaultSize={40}>
					<div class={pane}>Agent log</div>
				</Resizable.Panel>
			</Resizable.PanelGroup>
		</Resizable.Panel>
	</Resizable.PanelGroup>
	</div>
</div>
