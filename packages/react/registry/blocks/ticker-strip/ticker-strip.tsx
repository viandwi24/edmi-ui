import { cn } from "cn";
import type * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/edmi/ui/avatar";
import { Card } from "@/registry/edmi/ui/card";
import type { Elevation } from "@/registry/edmi/ui/elevation";

type TickerItem = {
	symbol: string;
	price: string;
	/** Signed percentage string, e.g. `+0.42%` or `−0.31%`. Sign sets the color. */
	change: string;
	/** Avatar image; falls back to the symbol's first letter. */
	image?: string;
	href?: string;
};

const isDown = (s: string) => /^[-−–]/.test(s.trim());

function TickerCell({ item }: { item: TickerItem }) {
	const content = (
		<>
			<div className="flex items-center gap-2">
				<Avatar className="size-[22px]">
					{item.image ? <AvatarImage src={item.image} alt="" /> : null}
					<AvatarFallback className="text-[9px]">
						{item.symbol.charAt(0)}
					</AvatarFallback>
				</Avatar>
				<span className="font-mono text-xs text-muted-foreground">
					{item.symbol}
				</span>
			</div>
			<div className="mt-2.5 font-mono text-[17px]">{item.price}</div>
			<div
				className={cn(
					"mt-1 font-mono text-xs",
					isDown(item.change) ? "text-destructive-text" : "text-success-text",
				)}
			>
				{item.change}
			</div>
		</>
	);
	const cls =
		"block min-w-[150px] flex-1 px-[18px] py-3.5 not-first:border-s not-first:border-border";
	return item.href ? (
		<a
			href={item.href}
			className={cn(
				cls,
				"hover:bg-[color-mix(in_srgb,var(--accent)_50%,var(--background))]",
			)}
		>
			{content}
		</a>
	) : (
		<div className={cls}>{content}</div>
	);
}

// Horizontal row of price cells (avatar + symbol, mono price, up/down change).
function TickerStrip({
	className,
	items,
	elevation,
	...props
}: Omit<React.ComponentProps<typeof Card>, "children"> & {
	items: TickerItem[];
	/** ✦ depth of the strip (forwarded to Card). */
	elevation?: Elevation;
}) {
	return (
		<Card
			data-slot="ticker-strip"
			elevation={elevation}
			tabIndex={0}
			className={cn(
				"flex-row gap-0 overflow-x-auto p-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
				className,
			)}
			{...props}
		>
			{items.map((item) => (
				<TickerCell key={item.symbol} item={item} />
			))}
		</Card>
	);
}

export type { TickerItem };
export { TickerStrip };
