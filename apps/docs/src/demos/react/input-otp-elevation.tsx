import {
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
} from "@edmi-react/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";

const levels = [
	{ value: "sunken", label: "Sunken (-1)" },
	{ value: "flat", label: "Flat (0)" },
	{ value: "raised", label: "Raised (+1)" },
	{ value: "floating", label: "Floating (+2)" },
] as const;

export default function Demo() {
	return (
		<div className="flex flex-col gap-5">
			{levels.map(({ value, label }) => (
				<div key={value} className="flex flex-col gap-2">
					<p className="text-xs font-medium text-muted-foreground">{label}</p>
					<InputOTP
						aria-label="One-time code"
						maxLength={4}
						pattern={REGEXP_ONLY_DIGITS}
						elevation={value}
					>
						<InputOTPGroup>
							<InputOTPSlot index={0} />
							<InputOTPSlot index={1} />
							<InputOTPSlot index={2} />
							<InputOTPSlot index={3} />
						</InputOTPGroup>
					</InputOTP>
				</div>
			))}
		</div>
	);
}
