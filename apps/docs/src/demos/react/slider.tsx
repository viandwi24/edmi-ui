import { Slider } from "@edmi-react/ui/slider";

export default function Demo() {
	return (
		<div className="flex w-72 flex-col gap-6">
			<Slider aria-label="Allocation" defaultValue={[33]} max={100} step={1} />
			<Slider aria-label="Price range" defaultValue={[25, 75]} />
			<Slider aria-label="Weights" defaultValue={[20, 50, 80]} />
		</div>
	);
}
