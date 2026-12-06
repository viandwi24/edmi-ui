"use client";

import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";
import { Children } from "react";
import { IconPlaceholder } from "@/edmi/icon-placeholder";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/registry/edmi/ui/dropdown-menu";
import { InputGroupButton } from "@/registry/edmi/ui/input-group";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/registry/edmi/ui/tooltip";
export type PromptInputButtonTooltip =
	| string
	| {
			content: ReactNode;
			shortcut?: string;
			side?: ComponentProps<typeof TooltipContent>["side"];
	  };

export type PromptInputButtonProps = ComponentProps<typeof InputGroupButton> & {
	tooltip?: PromptInputButtonTooltip;
};

export const PromptInputButton = ({
	variant = "ghost",
	className,
	size,
	tooltip,
	...props
}: PromptInputButtonProps) => {
	const hasLabel = Children.count(props.children) > 1;
	const newSize = size ?? (hasLabel ? "sm" : "icon-sm");

	const button = (
		<InputGroupButton
			className={cn(
				"text-[13px] text-foreground",
				newSize === "sm" && "h-8 gap-1.5 px-2.5",
				className,
			)}
			size={newSize}
			type="button"
			variant={variant}
			{...props}
		/>
	);

	if (!tooltip) {
		return button;
	}

	const tooltipContent =
		typeof tooltip === "string" ? tooltip : tooltip.content;
	const shortcut = typeof tooltip === "string" ? undefined : tooltip.shortcut;
	const side = typeof tooltip === "string" ? "top" : (tooltip.side ?? "top");

	return (
		<Tooltip>
			<TooltipTrigger render={button} />
			<TooltipContent side={side}>
				{tooltipContent}
				{shortcut && (
					<span className="ms-2 text-muted-foreground">{shortcut}</span>
				)}
			</TooltipContent>
		</Tooltip>
	);
};

export type PromptInputActionMenuProps = ComponentProps<typeof DropdownMenu>;
export const PromptInputActionMenu = (props: PromptInputActionMenuProps) => (
	<DropdownMenu {...props} />
);

export type PromptInputActionMenuTriggerProps = PromptInputButtonProps;

export const PromptInputActionMenuTrigger = ({
	className,
	children,
	...props
}: PromptInputActionMenuTriggerProps) => (
	<DropdownMenuTrigger
		render={
			<PromptInputButton
				aria-label="More actions"
				className={className}
				{...props}
			/>
		}
	>
		{children ?? (
			<IconPlaceholder
				lucide="PlusIcon"
				tabler="IconPlus"
				hugeicons="Add01Icon"
				phosphor="PlusIcon"
				remixicon="RiAddLine"
				className="size-4"
			/>
		)}
	</DropdownMenuTrigger>
);

export type PromptInputActionMenuContentProps = ComponentProps<
	typeof DropdownMenuContent
>;
export const PromptInputActionMenuContent = ({
	className,
	...props
}: PromptInputActionMenuContentProps) => (
	<DropdownMenuContent align="start" className={cn(className)} {...props} />
);

export type PromptInputActionMenuItemProps = ComponentProps<
	typeof DropdownMenuItem
>;
export const PromptInputActionMenuItem = ({
	className,
	...props
}: PromptInputActionMenuItemProps) => (
	<DropdownMenuItem className={cn(className)} {...props} />
);
