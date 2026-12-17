import { ArrowDown, ChevronRight } from "lucide-react";
import { RELEASES_URL } from "../../config/constants";
import type { GitHubReleaseAsset } from "../../config/types";
import { useLocale } from "../../i18n/LocaleContext";
import { Desktop } from "./Desktop";
import { DownloadMenu } from "./DownloadMenu";

type HeroSectionProps = {
	isLoadingRelease: boolean;
	releaseText: string;
	releaseDate: string;
	latestReleaseUrl?: string;
	latestAssets: GitHubReleaseAsset[];
};

export function HeroSection({
	isLoadingRelease,
	releaseText,
	releaseDate,
	latestReleaseUrl,
	latestAssets,
}: HeroSectionProps) {
	const {
		messages: { design },
	} = useLocale();
	const [intro, accent] = design.heroHeading.split("\n");
	return (
		<section className="hero" aria-labelledby="hero-heading">
			<div className="hero-copy wrap">
				<a
					className="release"
					href={latestReleaseUrl ?? RELEASES_URL}
					target="_blank"
					rel="noopener noreferrer"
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
				</a>
				<h1 id="hero-heading">
					{intro} <em>{accent}</em>
				</h1>
				<p className="hero-description">{design.heroDescription}</p>
				<div className="actions">
					<DownloadMenu
						isLoadingRelease={isLoadingRelease}
						latestAssets={latestAssets}
					/>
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
