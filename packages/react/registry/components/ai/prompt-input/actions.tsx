"use client";
import type { ComponentProps } from "react";
import { useCallback } from "react";
import { IconPlaceholder } from "@/edmi/icon-placeholder";
import { DropdownMenuItem } from "@/registry/edmi/ui/dropdown-menu";
import { usePromptInputAttachments } from "./context";
import { captureScreenshot } from "./helpers";
export type PromptInputActionAddAttachmentsProps = ComponentProps<
	typeof DropdownMenuItem
> & {
	label?: string;
};

export const PromptInputActionAddAttachments = ({
	label = "Add photos or files",
	...props
}: PromptInputActionAddAttachmentsProps) => {
	const attachments = usePromptInputAttachments();

	const handleSelect = useCallback(() => {
		attachments.openFileDialog();
	}, [attachments]);

	return (
		<DropdownMenuItem {...props} onClick={handleSelect}>
			<IconPlaceholder
				lucide="ImageIcon"
				tabler="IconPhoto"
				hugeicons="Image01Icon"
				phosphor="ImageIcon"
				remixicon="RiImageLine"
				className="size-4"
			/>{" "}
			{label}
		</DropdownMenuItem>
	);
};

export type PromptInputActionAddScreenshotProps = ComponentProps<
	typeof DropdownMenuItem
> & {
	label?: string;
};

export const PromptInputActionAddScreenshot = ({
	label = "Take screenshot",
	onClick,
	...props
}: PromptInputActionAddScreenshotProps) => {
	const attachments = usePromptInputAttachments();

	const handleSelect = useCallback(
		async (event: React.MouseEvent<HTMLElement>) => {
			onClick?.(event as never);
			if (event.defaultPrevented) {
				return;
			}

			try {
				const screenshot = await captureScreenshot();
				if (screenshot) {
					attachments.add([screenshot]);
				}
			} catch (error) {
				if (
					error instanceof DOMException &&
					(error.name === "NotAllowedError" || error.name === "AbortError")
				) {
					return;
				}
				throw error;
			}
		},
		[onClick, attachments],
	);

	return (
		<DropdownMenuItem {...props} onClick={handleSelect}>
			<IconPlaceholder
				lucide="MonitorIcon"
				tabler="IconDeviceDesktop"
				hugeicons="ComputerIcon"
				phosphor="MonitorIcon"
				remixicon="RiComputerLine"
				className="size-4"
			/>
			{label}
		</DropdownMenuItem>
	);
};
