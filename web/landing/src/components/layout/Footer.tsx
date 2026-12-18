import {
	GITHUB_DISCUSSIONS_URL,
	GITHUB_REPOSITORY_URL,
	MICROSOFT_STORE_URL,
	REDDIT_COMMUNITY_URL,
	SUPPORT_URL,
} from "../../config/constants";
import { useLocale } from "../../i18n/LocaleContext";
import { Brand } from "./Banner";

export function Footer({ openDownloads }: { openDownloads: () => void }) {
	const { messages } = useLocale();
	return (
		<div className="closing">
			<section
				className="community wrap"
				aria-labelledby="community-heading"
				id="community"
			>
				<div>
					<h2 id="community-heading">{messages.design.communityHeading}</h2>
					<p>{messages.design.communityDescription}</p>
				</div>
				<div className="actions">
					<button
						className="button get-app"
						type="button"
						onClick={openDownloads}
						aria-haspopup="dialog"
					>
						{messages.design.download} ↓
					</button>
					<a
						className="button button-outline"
						href={GITHUB_DISCUSSIONS_URL}
						target="_blank"
						rel="noopener noreferrer"
					>
						{messages.footer.discussions}
						<span aria-hidden="true">↗</span>
					</a>
				</div>
			</section>
			<footer className="site-footer">
				<div className="footer-sheet">
					<div className="wrap">
						<div className="footer-links">
							<a
								href={GITHUB_REPOSITORY_URL}
								target="_blank"
								rel="noopener noreferrer"
							>
								GitHub ↗
							</a>
							<button
								type="button"
								aria-haspopup="dialog"
								onClick={openDownloads}
							>
								{messages.footer.releases}
							</button>
							<a
								href={MICROSOFT_STORE_URL}
								target="_blank"
								rel="noopener noreferrer"
							>
								Microsoft Store ↗
							</a>
							<a
								href={REDDIT_COMMUNITY_URL}
								target="_blank"
								rel="noopener noreferrer"
							>
								Reddit ↗
							</a>
							<a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
								{messages.sections.support.heading} ↗
							</a>
						</div>
						<div className="footer-bottom">
							<Brand />
							<span>© {new Date().getFullYear()} sametcn99 · GPL-3.0</span>
							<a href="#top" aria-label={messages.design.backToTop}>
								↑
							</a>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}
