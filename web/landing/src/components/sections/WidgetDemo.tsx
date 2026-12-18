import {
	Activity,
	AudioLines,
	ChevronLeft,
	ChevronRight,
	ClipboardList,
	Clock3,
	CloudSun,
	CodeXml,
	Gamepad2,
	Play,
} from "lucide-react";
import { useState } from "react";
import { useLocale } from "../../i18n/LocaleContext";
import { FileActions } from "../FileActions";
import host from "./demo-host.js?raw";
import "./WidgetDemo.css";

const files = import.meta.glob<string>(
	"../../../../../HTWind/Templates/*.html",
	{ query: "?raw", import: "default", eager: true },
);
const shortcuts = new Map([
	["clock", Clock3],
	["tictactoe", Gamepad2],
	["visualizer", AudioLines],
	["weather", CloudSun],
	["system-monitor", Activity],
	["clipboard-studio", ClipboardList],
]);
const featured = Array.from(shortcuts.keys());
function order(name: string) {
	const index = featured.indexOf(name);
	return index < 0 ? featured.length : index;
}
const templates = Object.entries(files)
	.map(([path, source]) => {
		const name = path.slice(path.lastIndexOf("/") + 1, -5);
		const title = source.match(/<title>([^<]+)<\/title>/i)?.[1] ?? name;
		return { name, title, source };
	})
	.sort(
		(a, b) => order(a.name) - order(b.name) || a.name.localeCompare(b.name),
	);
function preview(source: string) {
	return source.replace("queryEl.focus();", "").replace(
		/<head>/i,
		() => `<head>
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
 <style>html{color-scheme:dark}button,input,select{min-width:0}*{scrollbar-width:thin}</style>
 <script>${host}</script>`,
	);
}
export function WidgetDemo() {
	const {
		messages: { design },
	} = useLocale();
	const [index, setIndex] = useState(0);
	const [code, setCode] = useState(false);
	const { name, title, source } = templates[index];
	const next = (delta: number) =>
		setIndex((index + delta + templates.length) % templates.length);
	return (
		<div className="demo">
			<div className="demo-toolbar">
				<div className="demo-picker" dir="ltr">
					<button
						type="button"
						aria-label={
							templates[(index + templates.length - 1) % templates.length].title
						}
						onClick={() => next(-1)}
					>
						<ChevronLeft size={18} />
					</button>
					<select
						aria-label={design.navWidgets}
						value={index}
						onChange={(e) => setIndex(Number(e.target.value))}
					>
						{templates.map((item, i) => (
							<option key={item.name} value={i}>
								{item.title}
							</option>
						))}
					</select>
					<button
						type="button"
						aria-label={templates[(index + 1) % templates.length].title}
						onClick={() => next(1)}
					>
						<ChevronRight size={18} />
					</button>
				</div>
				<fieldset aria-label={design.navWidgets} className="segmented-control">
					<button
						type="button"
						aria-pressed={!code}
						onClick={() => setCode(false)}
					>
						<Play size={15} />
						{design.demo}
					</button>
					<button
						type="button"
						aria-pressed={code}
						onClick={() => setCode(true)}
					>
						<CodeXml size={16} />
						{design.source}
					</button>
				</fieldset>
			</div>
			<div className="studio">
				<fieldset className="dock" aria-label={design.navWidgets}>
					{templates.map((item, i) => {
						const Icon = shortcuts.get(item.name);
						if (!Icon) return null;
						return (
							<button
								key={item.name}
								type="button"
								title={item.title}
								aria-label={item.title}
								aria-pressed={index === i}
								onClick={() => {
									setIndex(i);
									setCode(false);
								}}
							>
								<Icon size={21} />
								<span>{item.title}</span>
							</button>
						);
					})}
				</fieldset>
				<div className="demo-stage" dir="ltr">
					{code ? (
						<pre key={name}>
							<code>{source}</code>
						</pre>
					) : (
						<iframe
							key={name}
							title={title}
							sandbox="allow-scripts"
							loading="lazy"
							srcDoc={preview(source)}
							className={`demo-${name}`}
						/>
					)}
				</div>
			</div>
			<div className="demo-status">
				<span>
					<span className="status-dot" />
					{!code && !["clock", "tictactoe"].includes(name)
						? design.sample
						: `${name}.html`}
				</span>
				<FileActions key={name} name={`${name}.html`} source={source} />
			</div>
		</div>
	);
}
