import { Cpu, Move, Navigation, Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocale } from "../../i18n/LocaleContext";
import "./Desktop.css";

function Clock() {
	const { locale } = useLocale();
	const [now, setNow] = useState(() => new Date());
	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), 10000);
		return () => clearInterval(timer);
	}, []);
	return (
		<>
			<time>
				{now.toLocaleTimeString(locale, {
					hour: "2-digit",
					minute: "2-digit",
					hourCycle: "h23",
				})}
			</time>
			<span dir="auto">
				{now.toLocaleDateString(locale, {
					weekday: "long",
					month: "long",
					day: "numeric",
				})}
			</span>
		</>
	);
}

function Weather() {
	const {
		messages: { design },
	} = useLocale();
	return (
		<>
			<div className="forecast">
				<strong>18°</strong>
				<svg aria-hidden="true" focusable="false" viewBox="0 0 90 70">
					<defs>
						<linearGradient id="sun" x2="0" y2="1">
							<stop stopColor="#ffe164" />
							<stop offset="1" stopColor="#ff9300" />
						</linearGradient>
						<linearGradient id="cloud" x2=".35" y2="1">
							<stop offset=".25" stopColor="#fff" />
							<stop offset=".78" stopColor="#eff7ff" />
							<stop offset="1" stopColor="#c0d9f9" />
						</linearGradient>
					</defs>
					<circle cx="60" cy="27" r="23" fill="url(#sun)" />
					<path
						d="M19 63a15 15 0 0 1 0-30 21 21 0 0 1 40 2 14 14 0 1 1 2 28Z"
						fill="url(#cloud)"
					/>
				</svg>
			</div>
			<b>
				İstanbul <Navigation size={12} fill="currentColor" />
			</b>
			<span dir="auto">{design.weather}</span>
		</>
	);
}

function SystemStats() {
	const curve =
		"M0 45L9 42 17 43 23 33 30 40 39 36 46 38 55 19 62 33 69 29 76 34 84 30 92 13 97 16 104 5 111 22 117 17 124 28 133 34 139 30 147 32 153 19 160 26 166 21 173 26 181 18 187 25 194 24 200 16";
	return (
		<>
			<div>
				<Cpu size={17} /> CPU <strong>32%</strong>
			</div>
			<svg
				viewBox="0 0 200 60"
				preserveAspectRatio="none"
				aria-hidden="true"
				focusable="false"
			>
				<defs>
					<linearGradient id="usage" x2="0" y2="1">
						<stop stopColor="#4a98ff" stopOpacity=".42" />
						<stop offset="1" stopColor="#4a98ff" stopOpacity="0" />
					</linearGradient>
				</defs>
				<path d={`${curve} V60H0Z`} fill="url(#usage)" />
				<path
					d={curve}
					fill="none"
					stroke="#79b4ff"
					strokeWidth="2.2"
					strokeLinejoin="round"
				/>
			</svg>
			<div>
				RAM <span className="meter" /> <b>48%</b>
			</div>
		</>
	);
}

// A short, locally synthesized loop. Audio starts only on explicit playback.
function Music() {
	const {
		messages: { design },
	} = useLocale();
	const [playing, setPlaying] = useState(false);
	const audio = useRef<AudioContext | null>(null);
	useEffect(
		() => () => {
			void audio.current?.close();
		},
		[],
	);
	function toggle() {
		if (!audio.current) {
			const ctx = new AudioContext();
			audio.current = ctx;
			const notes = [
				293.66, 440, 554.37, 659.25, 554.37, 440, 369.99, 440, 246.94, 369.99,
				440, 587.33, 554.37, 440, 329.63, 369.99,
			];
			const length = ctx.sampleRate * 8;
			const loop = ctx.createBuffer(1, length, ctx.sampleRate);
			const samples = loop.getChannelData(0);
			for (const [step, freq] of notes.entries()) {
				const start = Math.round((step * ctx.sampleRate) / 2);
				for (let i = 0; i < ctx.sampleRate * 2; i++) {
					const t = i / ctx.sampleRate;
					const phase = t * freq * 2 * Math.PI;
					samples[(start + i) % length] +=
						(Math.sin(phase) + 0.45 * Math.sin(phase / 2)) *
						0.11 *
						Math.min(1, 16 * t) *
						Math.exp(-3 * t);
				}
			}
			const source = ctx.createBufferSource();
			source.buffer = loop;
			source.loop = true;
			source.connect(ctx.destination);
			source.start();
		}
		if (playing) void audio.current.suspend();
		else void audio.current.resume();
		setPlaying(!playing);
	}
	return (
		<>
			<div className="song">
				<div className="cover" />
				<div>
					<b>Daybreak</b>
					<span>HTWind</span>
				</div>
				<button
					className="play"
					type="button"
					aria-label={playing ? design.pause : design.play}
					onClick={toggle}
				>
					{playing ? (
						<Pause size={16} fill="currentColor" />
					) : (
						<Play size={16} fill="currentColor" />
					)}
				</button>
			</div>
			<div className="wave" data-playing={playing}>
				{[
					10, 16, 8, 18, 29, 23, 12, 17, 25, 14, 8, 14, 16, 26, 35, 22, 14, 18,
					26, 21, 15, 11, 20, 33, 24, 12, 17, 19, 10, 13, 24, 29, 17, 12, 15,
					21, 32, 22, 16, 10, 15, 9,
				].map((height, i) => (
					<i
						// biome-ignore lint/suspicious/noArrayIndexKey: A static waveform is indexed by sample position.
						key={i}
						style={{ height, animationDelay: `${-i * 0.13}s` }}
					/>
				))}
			</div>
		</>
	);
}

type Offset = { x: number; y: number };
const directions: Record<string, Offset> = {
	ArrowLeft: { x: -10, y: 0 },
	ArrowRight: { x: 10, y: 0 },
	ArrowUp: { x: 0, y: -10 },
	ArrowDown: { x: 0, y: 10 },
};
function Tile({
	name,
	children,
	label,
	onMove,
	offset,
}: {
	name: string;
	children: ReactNode;
	label: string;
	onMove: (offset: Offset) => void;
	offset: Offset;
}) {
	const drag = useRef<Offset | null>(null);
	function move(tile: HTMLElement, x: number, y: number) {
		const stage = tile.offsetParent as HTMLElement;
		onMove({
			x: Math.max(
				-tile.offsetLeft,
				Math.min(x, stage.clientWidth - tile.offsetWidth - tile.offsetLeft),
			),
			y: Math.max(
				-tile.offsetTop,
				Math.min(y, stage.clientHeight - tile.offsetHeight - tile.offsetTop),
			),
		});
	}
	return (
		<div
			className={`tile ${name}`}
			style={{ translate: `${offset.x}px ${offset.y}px` }}
		>
			<div className="glass">{children}</div>
			<button
				className="grip"
				type="button"
				aria-label={label}
				aria-describedby="drag-hint"
				aria-keyshortcuts="ArrowRight ArrowLeft ArrowUp ArrowDown"
				onPointerDown={(e) => {
					if (e.button !== 0) return;
					e.currentTarget.setPointerCapture(e.pointerId);
					drag.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
				}}
				onLostPointerCapture={() => {
					drag.current = null;
				}}
				onPointerMove={(e) => {
					if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
						move(
							e.currentTarget.parentElement as HTMLElement,
							e.clientX - drag.current.x,
							e.clientY - drag.current.y,
						);
					}
				}}
				onKeyDown={(e) => {
					const step = directions[e.key];
					if (step) {
						e.preventDefault();
						move(
							e.currentTarget.parentElement as HTMLElement,
							offset.x + step.x,
							offset.y + step.y,
						);
					}
				}}
				onClick={(e) => {
					if (e.detail === 0 && (offset.x || offset.y)) onMove({ x: 0, y: 0 });
				}}
			/>
		</div>
	);
}
export function Desktop() {
	const {
		messages: { design, content },
	} = useLocale();
	const [positions, setPositions] = useState<Record<string, Offset>>({});
	const [active, setActive] = useState("");
	const stage = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const observer = new ResizeObserver(() => setPositions({}));
		if (stage.current) observer.observe(stage.current);
		return () => observer.disconnect();
	}, []);
	const tiles = [
		{ name: "weather", label: content.widgets[1].label, node: <Weather /> },
		{ name: "clock", label: content.widgets[0].label, node: <Clock /> },
		{ name: "music", label: "Daybreak", node: <Music /> },
		{ name: "stats", label: "CPU / RAM", node: <SystemStats /> },
	];
	return (
		<div className="desktop" dir="ltr">
			<div className="stage" ref={stage} data-active={active}>
				{tiles.map(({ name, label, node }) => (
					<Tile
						key={name}
						name={name}
						label={label}
						offset={positions[name] ?? { x: 0, y: 0 }}
						onMove={(pos) => {
							setActive(name);
							setPositions((prev) => ({ ...prev, [name]: pos }));
						}}
					>
						{node}
					</Tile>
				))}
			</div>
			<div className="hint" id="drag-hint">
				{Object.keys(positions).length ? (
					<button type="button" onClick={() => setPositions({})}>
						<RotateCcw size={15} />
						{design.resetLayout}
					</button>
				) : (
					<>
						<Move size={15} />
						{design.drag}
					</>
				)}
			</div>
		</div>
	);
}
