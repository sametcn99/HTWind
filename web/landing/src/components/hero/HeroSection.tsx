import { ArrowDown, ChevronDown, ChevronRight } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext";
import { Desktop } from "./Desktop";

type HeroSectionProps = {
	isLoadingRelease: boolean;
	releaseText: string;
	releaseDate: string;
	openDownloads: () => void;
};

export function HeroSection({
	isLoadingRelease,
	releaseText,
	releaseDate,
	openDownloads,
}: HeroSectionProps) {
	const {
		messages: { design },
	} = useLocale();
	const [intro, accent] = design.heroHeading.split("\n");
	return (
		<section className="hero" aria-labelledby="hero-heading">
			<div className="hero-copy wrap">
				<button
					type="button"
					className="release"
					aria-haspopup="dialog"
					onClick={openDownloads}
					title={releaseDate}
				>
					<span className="status-dot" />
					{design.eyebrow}
					<span
						className={isLoadingRelease ? "sr-only" : "version"}
						aria-live="polite"
					>
						{releaseText}
					</span>
					<ChevronRight size={14} />
				</button>
				<h1 id="hero-heading">
					{intro} <em>{accent}</em>
				</h1>
				<p className="hero-description">{design.heroDescription}</p>
				<div className="actions">
					<button
						type="button"
						className="button button-primary"
						onClick={openDownloads}
						aria-haspopup="dialog"
					>
						<svg
							width="17"
							height="17"
							viewBox="0 0 17 17"
							fill="currentColor"
							aria-hidden="true"
							focusable="false"
						>
							<path d="M0 0h8v8H0zM9 0h8v8H9zM0 9h8v8H0zM9 9h8v8H9z" />
						</svg>
						{design.download}
						<ChevronDown size={16} />
					</button>
					<a className="button secondary" href="#explore">
						{design.navExplore}
						<ArrowDown size={17} />
					</a>
				</div>
			</div>
			<Desktop />
		</section>
	);
}
