"use client";

import type { ChatStatus } from "ai";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { useCallback } from "react";
import { IconPlaceholder } from "@/edmi/icon-placeholder";
import { InputGroupButton } from "@/registry/edmi/ui/input-group";
import { Spinner } from "@/registry/edmi/ui/spinner";
export type PromptInputSubmitProps = ComponentProps<typeof InputGroupButton> & {
	status?: ChatStatus;
	onStop?: () => void;
};

export const PromptInputSubmit = ({
	className,
	variant,
	size = "icon-sm",
	status,
	onStop,
	onClick,
	children,
	...props
}: PromptInputSubmitProps) => {
	const isGenerating = status === "submitted" || status === "streaming";

	let Icon = (
		<IconPlaceholder
			lucide="ArrowUpIcon"
			tabler="IconArrowUp"
			hugeicons="ArrowUp02Icon"
			phosphor="ArrowUpIcon"
			remixicon="RiArrowUpLine"
			className="size-4"
		/>
	);

	if (status === "submitted") {
		Icon = <Spinner />;
	} else if (status === "streaming") {
		Icon = (
			<IconPlaceholder
				lucide="SquareIcon"
				tabler="IconPlayerStopFilled"
				hugeicons="StopIcon"
				phosphor="StopIcon"
				remixicon="RiStopFill"
				className="size-3.5 fill-current"
			/>
		);
	} else if (status === "error") {
		Icon = (
			<IconPlaceholder
				lucide="XIcon"
				tabler="IconX"
				hugeicons="Cancel01Icon"
				phosphor="XIcon"
				remixicon="RiCloseLine"
				className="size-4"
			/>
		);
	}

	const handleClick = useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			if (isGenerating && onStop) {
				e.preventDefault();
				onStop();
				return;
			}
			onClick?.(e as never);
		},
		[isGenerating, onStop, onClick],
	);

	return (
		<InputGroupButton
			aria-label={isGenerating ? "Stop" : "Submit"}
			data-slot="ai-prompt-input-submit"
			data-status={status}
			className={cn("rounded-[9px]", className)}
			onClick={handleClick}
			size={size}
			type={isGenerating && onStop ? "button" : "submit"}
			variant={variant ?? (status === "error" ? "destructive" : "default")}
			{...props}
		>
			{children ?? Icon}
		</InputGroupButton>
	);
};
