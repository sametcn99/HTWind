import { useEffect, useRef } from "react";
import "./AlpineBackdrop.css";

export function AlpineBackdrop() {
	const backdrop = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const node = backdrop.current;
		if (
			!node ||
			(CSS.supports("animation-timeline: scroll(root block)") &&
				CSS.supports("timeline-scope: --valley"))
		)
			return;
		const woodland = document.querySelector(".woodland");
		// Browsers without native scroll timelines scrub the same paused CSS keyframes.
		const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
		let frame = 0;
		function update() {
			frame = 0;
			const distance =
				document.documentElement.scrollHeight - window.innerHeight;
			const progress =
				distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
			const bounds = woodland?.getBoundingClientRect();
			node?.style.setProperty("--travel", String(progress));
			if (bounds) {
				const valley =
					(window.innerHeight - bounds.top) /
					(window.innerHeight + bounds.height);
				node?.style.setProperty(
					"--valley-travel",
					String(Math.max(0, Math.min(1, valley))),
				);
			}
		}
		function schedule() {
			if (motion.matches && !frame) frame = requestAnimationFrame(update);
		}
		const resize = new ResizeObserver(schedule);
		resize.observe(document.body);
		if (woodland) resize.observe(woodland);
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
			<div className="sky">
				<svg width="100%" height="100%" aria-hidden="true" focusable="false">
					<defs>
						<pattern
							id="stars"
							width="409"
							height="237"
							patternUnits="userSpaceOnUse"
						>
							<path
								stroke="#d2eaff"
								strokeWidth="1.4"
								strokeLinecap="round"
								d="M8 80h.2m49 44h.1M60 39h.3M197 193h.8M235 36h.3M340 139h.3M321 204h.1M125 121h.3"
							/>
							<path
								stroke="#a7d9ff"
								strokeWidth=".8"
								strokeLinecap="round"
								d="M15 216h1m50 -14h.6M150 7h1M202 68h.8M269 105h1M360 86h1M172 93h1M144 180h1M83 54h1M380 210h1M52 98h1M209 95h1"
							/>
						</pattern>
					</defs>
					<rect width="100%" height="100%" fill="url(#stars)" />
				</svg>
				<div className="moon" />
			</div>
			<div className="panorama">
				<svg width="0" height="0" aria-hidden="true" focusable="false">
					<defs>
						{Object.entries(ridges).map(([name, d]) => (
							<clipPath
								key={name}
								id={`alpine-${name}`}
								clipPathUnits="objectBoundingBox"
							>
								<path transform={`scale(${1 / 1984} ${1 / 794})`} d={d} />
							</clipPath>
						))}
					</defs>
				</svg>
				<div className="sunrise" />
				<div className="ridge distant" />
				<div className="ridge west" />
				<div className="ridge east" />
				<div className="mist" />
				<div className="ridge near" />
			</div>
			<div className="forest" />
			<div className="hillside" />
			<div className="valley-fog" />
			<div className="pine pine-left" />
			<div className="pine pine-right" />
			<div className="lake" />
		</div>
	);
}

// Outlines in the 1984 × 794 source image. Lower edges overlap behind the
// nearer ranges so each ridge can shift without revealing a straight seam.
const ridges = {
	distant: `M0 560 L480 488 640 451 675 435 715 428 734 422 746 425 782 413 790 410 815 420 839 415 850 410 879 425 889 421 912 430 925 430 936 443 974 427 984 437 1002 433 1020 440 1036 433 1048 437 1075 426 1088 429 1110 417 1128 426 1152 425 1176 437 1200 438 1212 447 1225 444 1242 449 1266 443 1313 450 1349 449 1390 454 1430 447 1460 461 1505 439 1984 510 V794 H0Z`,
	west: `M0 298 L10 287 18 286 28 294 37 286 50 291 68 264 78 259 85 261 100 253 104 245 114 239 129 251 134 245 144 253 150 248 165 255 181 251 201 237 218 220 223 224 235 221 246 210 256 208 271 197 284 207 300 228 327 248 340 246 359 267 369 271 381 287 402 299 414 295 425 310 434 314 443 324 458 320 463 324 475 317 487 337 499 343 510 362 524 377 535 387 550 383 564 399 584 395 603 383 619 406 631 414 642 418 653 414 675 434 696 452 726 459 740 454 755 470 770 463 805 497 828 516 886 540 929 558 983 621 1042 666 1190 794 H0Z`,
	east: `M1984 384 L1967 385 1945 371 1924 360 1902 360 1874 341 1858 336 1837 318 1823 327 1810 328 1786 322 1773 327 1750 324 1733 311 1719 315 1704 310 1680 332 1666 328 1653 347 1633 362 1610 385 1590 380 1584 384 1576 376 1560 397 1544 415 1531 420 1524 412 1517 419 1504 406 1491 425 1487 416 1463 444 1453 439 1430 456 1411 476 1377 498 1361 489 1353 491 1336 472 1308 506 1289 515 1266 524 1239 546 1234 543 1207 569 1185 578 1164 568 1133 598 1106 605 1084 620 1021 650 954 704 820 794 H1984Z`,
	near: `M0 427 L19 390 35 356 52 364 84 372 119 388 149 397 169 411 217 425 269 440 304 439 322 430 339 423 371 430 409 435 487 481 536 503 618 549 687 577 750 599 868 653 932 678 1040 704 1181 668 1270 636 1387 570 1447 507 1490 462 1524 476 1547 463 1562 467 1605 446 1643 453 1685 466 1749 446 1815 420 1873 411 1940 404 1984 375 V794H0Z`,
};
