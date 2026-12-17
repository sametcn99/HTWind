import { strToU8, zipSync } from "fflate";
import { BookOpen, Braces, FileArchive, Sparkles } from "lucide-react";
import { useState } from "react";
import Markdown from "react-markdown";
import prompt from "../../../../chat.prompt.md?raw";
import schema from "../../../../HTWind/Templates/htwind.widget.schema.json?raw";
import readme from "../../../../README.md?raw";
import { useLocale } from "../i18n/LocaleContext";
import { saveFile } from "../lib/saveFile";
import { FileActions } from "./FileActions";

const guide = readme
	.split("## Widget Development")[1]
	.split("## Contributing")[0];
const files = import.meta.glob<string>(
	"../../../../HTWind/Templates/examples/multi-widget-package/**/*.{html,css,js,json}",
	{ query: "?raw", import: "default", eager: true },
);
const example = Object.fromEntries(
	Object.entries(files).map(([path, source]) => [
		path.split("/multi-widget-package/")[1],
		source,
	]),
);
function downloadExample() {
	const entries = Object.fromEntries(
		Object.entries(example).map(([name, source]) => [name, strToU8(source)]),
	);
	saveFile(
		"multi-widget-package.zip",
		new Blob([zipSync(entries)], { type: "application/zip" }),
	);
}
export default function Handbook() {
	const { messages: m } = useLocale();
	const tabs = {
		guide: { label: m.design.guide, icon: BookOpen },
		schema: { label: m.sections.packages.schemaLabel, icon: Braces },
		example: { label: m.sections.packages.exampleLabel, icon: FileArchive },
		prompt: { label: m.sections.widgets.promptLabel, icon: Sparkles },
	};
	type Page = keyof typeof tabs;
	const [page, setPage] = useState<Page>("guide");
	const [file, setFile] = useState("htwind.widget.json");
	const [name, source] =
		page === "schema"
			? ["htwind.widget.schema.json", schema]
			: page === "example"
				? [file, example[file]]
				: ["chat.prompt.md", prompt];
	return (
		<div className="handbook">
			<nav aria-label={m.design.docs}>
				{(Object.keys(tabs) as Page[]).map((id) => {
					const { label, icon: Icon } = tabs[id];
					return (
						<button
							type="button"
							key={id}
							aria-pressed={page === id}
							onClick={() => setPage(id)}
						>
							<Icon size={17} />
							{label}
						</button>
					);
				})}
			</nav>
			<div className="reader" key={page}>
				{page === "guide" ? (
					<article className="prose" lang="en" dir="ltr">
						<h3>Widget Development</h3>
						<Markdown
							skipHtml
							components={{
								a: ({ href, children }) => {
									const target = href?.endsWith(".schema.json")
										? "schema"
										: href?.endsWith("widget.json")
											? "example"
											: "prompt";
									return (
										<button type="button" onClick={() => setPage(target)}>
											{children}
										</button>
									);
								},
							}}
						>
							{guide}
						</Markdown>
					</article>
				) : (
					<>
						<div className="reader-bar" dir="ltr">
							{page === "example" ? (
								<select
									aria-label={tabs.example.label}
									value={file}
									onChange={(e) => setFile(e.target.value)}
								>
									{Object.keys(example).map((key) => (
										<option key={key}>{key}</option>
									))}
								</select>
							) : (
								<b>{name}</b>
							)}
							<FileActions
								key={name}
								name={name.split("/").pop() ?? name}
								source={source}
							/>
						</div>
						{page === "example" && (
							<button
								className="save-zip"
								type="button"
								onClick={downloadExample}
							>
								<FileArchive size={17} />
								{m.design.save} · ZIP
							</button>
						)}
						<pre key={name} dir="ltr">
							<code>{source}</code>
						</pre>
					</>
				)}
			</div>
		</div>
	);
}
