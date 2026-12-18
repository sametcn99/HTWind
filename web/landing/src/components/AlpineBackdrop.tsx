import { useEffect, useRef } from "react";
import "./AlpineBackdrop.css";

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
			<div className="panorama">
				<div className="mountains" />
				<svg
					className="sky"
					viewBox="0 0 1984 794"
					preserveAspectRatio="none"
					aria-hidden="true"
					focusable="false"
				>
					<defs>
						<linearGradient id="northern-lights" x1="0" y1="0" x2="0" y2="1">
							<stop stopColor="#7d6aff" stopOpacity="0" />
							<stop offset=".64" stopColor="#508aff" stopOpacity=".35" />
							<stop offset=".93" stopColor="#47dedc" stopOpacity=".68" />
							<stop offset="1" stopColor="#93ffef" />
						</linearGradient>
						<linearGradient id="sky-fade">
							<stop stopColor="white" stopOpacity="0" />
							<stop offset=".25" stopColor="white" />
							<stop offset=".75" stopColor="white" />
							<stop offset="1" stopColor="white" stopOpacity="0" />
						</linearGradient>
						<mask
							id="ribbon"
							maskContentUnits="objectBoundingBox"
							y="-50%"
							height="200%"
						>
							<rect y="-.5" width="1" height="2" fill="url(#sky-fade)" />
						</mask>
						<filter id="mist" x="-20%" y="-50%" width="140%" height="200%">
							<feGaussianBlur stdDeviation="17" />
						</filter>
						<radialGradient id="starlight">
							<stop stopColor="#e8fbff" />
							<stop offset=".12" stopColor="#8fd7ff" stopOpacity=".68" />
							<stop offset="1" stopColor="#69b7ff" stopOpacity="0" />
						</radialGradient>
						<g id="beacon">
							<circle r="19" fill="url(#starlight)" />
							<path d="M0 -12 1 -1 10 0 1 1 0 12 -1 1 -10 0 -1 -1Z" />
						</g>
					</defs>
					<g className="lights west">
						<path
							fill="url(#northern-lights)"
							filter="url(#mist)"
							mask="url(#ribbon)"
							d="M-60 8H800V295C522 278 605 65 337 131S135 118 -60 180Z"
						/>
						<use href="#beacon" x="270" y="138" />
						<path d="M84 112h2m46 83h1m224 -100h1m103 55h2m73 104h2m67 -143h1m82 98h2" />
					</g>
					<g className="lights valley">
						<path
							fill="url(#northern-lights)"
							filter="url(#mist)"
							mask="url(#ribbon)"
							d="M432 54H1505V183C1194 106 1298 348 921 307S740 250 432 156Z"
						/>
						<use href="#beacon" x="821" y="248" />
						<path d="M664 162h1m93 32h2m92 -67h1m87 127h1m72 -71h2m124 136h2m38 -165h1m121 90h1" />
					</g>
					<g className="lights east">
						<path
							fill="url(#northern-lights)"
							filter="url(#mist)"
							mask="url(#ribbon)"
							d="M1130 0H2044V94C1681 55 1744 275 1528 229S1326 302 1130 286Z"
						/>
						<use href="#beacon" x="1704" y="198" />
						<path d="M1300 131h2m57 168h1m89 -130h1m75 108h2m87 -173h1m46 50h1m119 -11h2m50 91h1m93 -98h1" />
					</g>
				</svg>
			</div>
		</div>
	);
}
