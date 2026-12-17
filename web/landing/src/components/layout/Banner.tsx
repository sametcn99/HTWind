import { BookOpen, ChevronDown, Globe2, Menu, X } from "lucide-react";
import { useId, useState } from "react";

import { useLocale } from "../../i18n/LocaleContext";
import { type LocaleCode, SUPPORTED_LOCALES } from "../../i18n/locales";

export function Brand() {
	const id = useId();
	return (
		<a className="wordmark" href="#top" aria-label="HTWind">
			<svg
				width="36"
				height="36"
				viewBox="0 0 36 36"
				fill="none"
				aria-hidden="true"
				focusable="false"
			>
				<defs>
					<linearGradient id={id} x2=".8" y2="1">
						<stop stopColor="#67bdff" />
						<stop offset="1" stopColor="#1751ec" />
					</linearGradient>
				</defs>
				<path d="M2 13Q2 9 6 9H21V30H6Q2 30 2 26Z" fill="#1546dd" />
				<rect
					x="9"
					y="5"
					width="25"
					height="21"
					rx="5"
					fill={`url(#${id})`}
					stroke="white"
					strokeWidth="1.6"
				/>
				<path
					d="M14 11H29M14 15H22"
					stroke="white"
					strokeWidth="2"
					strokeLinecap="round"
				/>
			</svg>
			HTWind
		</a>
	);
}

export function Banner({ openDocs }: { openDocs: () => void }) {
	const { locale, messages: m, changeLocale } = useLocale();
	const [open, setOpen] = useState(false);
	return (
		<header className="site-header wrap">
			<Brand />
			<nav
				id="navigation"
				data-open={open}
				className="site-nav"
				aria-label={m.design.navExplore}
			>
				{Object.entries({
					explore: m.design.navExplore,
					widgets: m.design.navWidgets,
					build: m.design.navBuild,
					questions: m.design.navFaq,
				}).map(([id, label]) => (
					<a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
						{label}
					</a>
				))}
			</nav>
			<div className="header-tools">
				<label className="language">
					<Globe2 size={17} />
					{locale.toUpperCase()}
					<ChevronDown size={14} />
					<select
						className="language-select"
						value={locale}
						aria-label={m.languageSelector.ariaLabel}
						onChange={(e) => changeLocale(e.target.value as LocaleCode)}
					>
						{SUPPORTED_LOCALES.map((code) => (
							<option key={code} value={code}>
								{m.languageSelector.options[code]}
							</option>
						))}
					</select>
				</label>
				<button
					className="source-link"
					type="button"
					aria-haspopup="dialog"
					aria-label={m.design.docs}
					onClick={() => {
						setOpen(false);
						openDocs();
					}}
				>
					<BookOpen size={17} />
					<span>{m.design.guide}</span>
				</button>
				<button
					type="button"
					className="mobile-menu"
					aria-expanded={open}
					aria-controls="navigation"
					aria-label={open ? m.lightbox.close : m.design.navExplore}
					onClick={() => setOpen(!open)}
				>
					{open ? <X /> : <Menu />}
				</button>
			</div>
		</header>
	);
}
