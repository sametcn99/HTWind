import { type CSSProperties, useEffect, useRef } from "react";
import "./AlpineBackdrop.css";

// Neighbouring slices move in different directions, but share the same image origin.
const offsets = [-0.165, 0.075, -0.09, 0.15, -0.12, 0.06, -0.18];

export function AlpineBackdrop() {
	const backdrop = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const node = backdrop.current;
		if (!node || CSS.supports("animation-timeline: scroll(root block)")) return;
		// Browsers without native scroll timelines scrub the same paused CSS keyframes.
		const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
		let frame = 0;
		function update() {
			frame = 0;
			const distance =
				document.documentElement.scrollHeight - window.innerHeight;
			const progress =
				distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
			node?.style.setProperty("--travel", String(progress));
		}
		function schedule() {
			if (motion.matches && !frame) frame = requestAnimationFrame(update);
		}
		const resize = new ResizeObserver(schedule);
		resize.observe(document.body);
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		motion.addEventListener("change", schedule);
		schedule();
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			motion.removeEventListener("change", schedule);
		};
	}, []);
	return (
		<div ref={backdrop} className="alpine" aria-hidden="true">
			<div
				className="panorama"
				style={{ "--count": offsets.length } as CSSProperties}
			>
				{offsets.map((offset, index) => (
					<div
						key={offset}
						className="facet"
						style={{ "--index": index, "--drift": offset } as CSSProperties}
					/>
				))}
			</div>
		</div>
	);
}
