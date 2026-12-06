import { cn } from "cn";
import type * as React from "react";
import { SpinnerIcon } from "@phosphor-icons/react";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
	return (
		<SpinnerIcon data-slot="spinner" role="status" aria-label="Loading" className={cn(
        				"size-4 animate-spin motion-reduce:animate-none",
        				className,
        			)} {...props} />
	);
}

export { Spinner };
