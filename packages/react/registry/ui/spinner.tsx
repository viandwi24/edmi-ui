import { cn } from "cn";
import type * as React from "react";
import { IconPlaceholder } from "@/edmi/icon-placeholder";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
	return (
		<IconPlaceholder
			lucide="Loader2Icon"
			tabler="IconLoader"
			hugeicons="Loading03Icon"
			phosphor="SpinnerIcon"
			remixicon="RiLoaderLine"
			data-slot="spinner"
			role="status"
			aria-label="Loading"
			className={cn(
				"size-4 animate-spin motion-reduce:animate-none",
				className,
			)}
			{...props}
		/>
	);
}

export { Spinner };
