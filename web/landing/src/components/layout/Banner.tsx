import { ArrowUpRight, ChevronDown, Globe2, Menu, X } from "lucide-react";
import { useId, useState } from "react";
import { GITHUB_REPOSITORY_URL } from "../../config/constants";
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

export function Banner() {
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
				<a
					className="source-link"
					href={GITHUB_REPOSITORY_URL}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="GitHub"
				>
					<svg
						viewBox="0 0 24 24"
						width="18"
						height="18"
						fill="currentColor"
						aria-hidden="true"
						focusable="false"
					>
						<path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.15c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.72 1.26 3.39.96.1-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.46-2.3 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.5 3.2-1.19 3.2-1.19.64 1.6.24 2.78.12 3.08.74.82 1.2 1.85 1.2 3.12 0 4.47-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.18c0 .31.21.67.8.55A11.6 11.6 0 0 0 12 .7Z" />
					</svg>
					<span>GitHub</span>
					<ArrowUpRight size={14} />
				</a>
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
