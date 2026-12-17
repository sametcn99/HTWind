import { Check, Copy, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { saveFile } from "../lib/saveFile";

export function FileActions({
	name,
	source,
}: {
	name: string;
	source: string;
}) {
	const {
		messages: { design },
	} = useLocale();
	const [status, setStatus] = useState<"copy" | "copied" | "manual">("copy");
	useEffect(() => {
		if (status === "copy") return;
		const timer = setTimeout(() => setStatus("copy"), 2500);
		return () => clearTimeout(timer);
	}, [status]);
	async function copy() {
		try {
			await navigator.clipboard.writeText(source);
			setStatus("copied");
		} catch {
			setStatus("manual");
		}
	}
	return (
		<div className="file-actions">
			<button
				type="button"
				aria-live="polite"
				onClick={copy}
				title={design.copy}
			>
				{status === "copied" ? <Check size={16} /> : <Copy size={16} />}
				{design[status]}
			</button>
			<button
				type="button"
				title={`${design.save} · ${name}`}
				aria-label={`${design.save} ${name}`}
				onClick={() =>
					saveFile(
						name,
						new Blob([source], { type: "application/octet-stream" }),
					)
				}
			>
				<Download size={16} />
			</button>
		</div>
	);
}
