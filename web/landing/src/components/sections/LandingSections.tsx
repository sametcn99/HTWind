import {
	ArrowUpRight,
	BookOpen,
	CodeXml,
	Images,
	LayoutGrid,
	Maximize2,
	PanelsTopLeft,
	Settings2,
	ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import type { ScreenshotItem } from "../../config/types";
import { interpolate } from "../../i18n/interpolate";
import { useLocale } from "../../i18n/LocaleContext";
import { FileActions } from "../FileActions";
import { WidgetDemo } from "./WidgetDemo";
import "./SectionMotion.css";

function Chapter({ number, children }: { number: string; children: string }) {
	return (
		<p className="eyebrow">
			<span aria-hidden="true">{number}</span>
			{children}
		</p>
	);
}

const featureIcons = [CodeXml, ShieldCheck, PanelsTopLeft];
const viewIcons = [LayoutGrid, Images, Settings2];
export function ProductFacts() {
	const { messages } = useLocale();
	return (
		<ul
			className="product-facts wrap"
			aria-label={messages.sections.highlights.ariaLabel}
		>
			{messages.content.highlights.map((highlight) => (
				<li key={highlight.value}>
					<strong>{highlight.value}</strong>
					<span>{highlight.label}</span>
				</li>
			))}
			<li>
				<strong>HTML / CSS / JS</strong>
				<span>WebView2</span>
			</li>
		</ul>
	);
}

export function AppShowcase({
	onSelectImage,
}: {
	onSelectImage: (image: ScreenshotItem) => void;
}) {
	const { messages } = useLocale();
	const [active, setActive] = useState(0);
	const labels = [
		messages.design.library,
		messages.design.gallery,
		messages.design.settings,
	];
	const screenshot = messages.content.overviewScreenshots[active];
	return (
		<section
			className="showcase section wrap"
			id="explore"
			aria-labelledby="htwind-overview-heading"
		>
			<div className="section-intro">
				<div>
					<Chapter number="01">{messages.design.navExplore}</Chapter>
					<h2 id="htwind-overview-heading">{messages.design.appHeading}</h2>
				</div>
				<p>{messages.design.appDescription}</p>
				<div className="showcase-toolbar">
					<fieldset
						className="segmented-control"
						aria-label={messages.design.navExplore}
					>
						{labels.map((label, index) => {
							const Icon = viewIcons[index];
							return (
								<button
									key={label}
									type="button"
									aria-pressed={active === index}
									onClick={() => setActive(index)}
								>
									<Icon size={16} />
									{label}
									<ArrowUpRight size={15} />
								</button>
							);
						})}
					</fieldset>
				</div>
			</div>
			<div className="gallery-frame">
				<div className="showcase-stage">
					<button
						className="screenshot-button"
						type="button"
						aria-label={interpolate(messages.sections.overview.viewLarger, {
							alt: screenshot.alt,
						})}
						onClick={() => onSelectImage(screenshot)}
					>
						<img
							key={screenshot.src}
							src={screenshot.src}
							alt={screenshot.alt}
							width="1380"
							height="990"
							loading="lazy"
							decoding="async"
						/>
						<span className="expand-cue" aria-hidden="true">
							<Maximize2 size={19} />
						</span>
					</button>
				</div>
				<div className="showcase-caption">
					<span>{screenshot.alt}</span>
					<span>{messages.sections.overview.screenshotHint}</span>
				</div>
			</div>
		</section>
	);
}

export function WidgetCollection() {
	const { messages } = useLocale();
	return (
		<section
			id="widgets"
			className="widgets-section section wrap"
			aria-labelledby="widgets-heading"
		>
			<div className="section-intro">
				<Chapter number="02">{messages.design.navWidgets}</Chapter>
				<h2 id="widgets-heading">{messages.design.widgetsHeading}</h2>
			</div>
			<WidgetDemo />
			<div className="capability-list">
				{messages.content.featureCards.map((feature, index) => {
					const Icon = featureIcons[index] ?? CodeXml;
					return (
						<article key={feature.title}>
							<span className="capability-symbol" aria-hidden="true">
								<Icon size={24} />
							</span>
							<h3>{feature.title}</h3>
							<p>{feature.description}</p>
						</article>
					);
				})}
			</div>
		</section>
	);
}

const htmlExample = `<style>
  :root { color-scheme: dark; }
  body {
    background: #101c31;
    color: #b9ddff;
    font: 30px system-ui;
    text-align: center;
  }
</style>
<time id="clock"></time>
<script>
  const clock = document.querySelector("#clock");
  function tick() {
    clock.textContent = new Date().toLocaleTimeString();
  }
  tick();
  setInterval(tick, 1000);
</script>`;
const manifestExample = JSON.stringify(
	{
		schemaVersion: 1,
		name: "my-desktop",
		widgets: [
			{
				widgetId: "clock-widget",
				name: "clock",
				relativePath: ".",
				entryFile: "clock.html",
				assets: [],
			},
		],
	},
	null,
	2,
);

export function BuilderSection({ openDocs }: { openDocs: () => void }) {
	const { messages } = useLocale();
	const [showManifest, setShowManifest] = useState(false);
	return (
		<section
			id="build"
			className="builder-section section"
			aria-labelledby="build-heading"
		>
			<div className="builder-inner wrap">
				<div className="builder-copy">
					<Chapter number="03">{messages.design.navBuild}</Chapter>
					<h2 id="build-heading">{messages.design.buildHeading}</h2>
					<p>{messages.design.buildDescription}</p>
					<div className="clock-example">
						<span>
							<i className="status-dot" />
							{messages.design.demo}
						</span>
						<iframe
							sandbox="allow-scripts"
							loading="lazy"
							title={messages.design.buildHeading}
							srcDoc={htmlExample}
						/>
					</div>
					<button
						type="button"
						className="button button-docs"
						aria-haspopup="dialog"
						onClick={openDocs}
					>
						<BookOpen size={18} />
						{messages.design.docs}
					</button>
				</div>
				<div className="code-panel" dir="ltr">
					<fieldset className="code-tabs" aria-label={messages.design.navBuild}>
						<button
							type="button"
							aria-pressed={!showManifest}
							onClick={() => setShowManifest(false)}
						>
							clock.html
						</button>
						<button
							type="button"
							aria-pressed={showManifest}
							onClick={() => setShowManifest(true)}
						>
							htwind.widget.json
						</button>
					</fieldset>
					<pre key={String(showManifest)}>
						<code>
							{(showManifest ? manifestExample : htmlExample)
								.split(/("[^"]*"|<\/?\w+|\b(?:const|new|function|1000)\b)/g)
								.map((part, i) =>
									i % 2 === 0 ? (
										part
									) : (
										<span
											// biome-ignore lint/suspicious/noArrayIndexKey: The code samples are immutable.
											key={i}
											className={part.startsWith('"') ? "literal" : "keyword"}
										>
											{part}
										</span>
									),
								)}
						</code>
					</pre>
					<div className="code-status">
						<span className="status-dot" />
						{showManifest ? "JSON" : "HTML"}
						<FileActions
							key={String(showManifest)}
							source={showManifest ? manifestExample : htmlExample}
							name={showManifest ? "htwind.widget.json" : "clock.html"}
						/>
					</div>
				</div>
			</div>
		</section>
	);
}

export function FaqSection() {
	const { messages } = useLocale();
	return (
		<section
			className="faq-section section wrap"
			id="questions"
			aria-labelledby="htwind-faq-heading"
		>
			<div>
				<Chapter number="04">{messages.design.navFaq}</Chapter>
				<h2 id="htwind-faq-heading">{messages.design.faqHeading}</h2>
			</div>
			<div className="faq-list">
				{messages.content.faqItems.map((faq) => (
					<details key={faq.question}>
						<summary>
							<h3>{faq.question}</h3>
							<span aria-hidden="true">+</span>
						</summary>
						<p>{faq.answer}</p>
					</details>
				))}
			</div>
		</section>
	);
}
