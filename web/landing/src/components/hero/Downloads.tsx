import { Archive, Download, File, Package, RotateCw } from "lucide-react";
import { lazy, Suspense } from "react";
import { RELEASES_URL } from "../../config/constants";
import type { useLatestRelease } from "../../hooks/useLatestRelease";
import { useLocale } from "../../i18n/LocaleContext";
import { INTL_LOCALE_MAP } from "../../i18n/locales";
import { formatFileSize } from "../../lib/formatters";

const Markdown = lazy(() => import("react-markdown"));

function kind(name: string) {
	if (/\.(exe|msi)$/i.test(name)) return "installer";
	if (/\.zip$/i.test(name)) return "portable";
	if (/\.(msix|appinstaller)$/i.test(name)) return "package";
	return "other";
}
const rank = { installer: 0, portable: 1, package: 2, other: 3 };

export function Downloads({
	latestRelease,
	releaseText,
	releaseDate,
	isLoadingRelease,
	latestAssets,
	retry,
}: ReturnType<typeof useLatestRelease>) {
	const { messages: m, locale } = useLocale();
	const assets = [...latestAssets].sort(
		(a, b) =>
			rank[kind(a.name)] - rank[kind(b.name)] || a.name.localeCompare(b.name),
	);
	return (
		<div className="download-list">
			{isLoadingRelease ? (
				<p role="status">{m.release.loadingLatest}</p>
			) : !assets.length ? (
				<div className="download-empty">
					<p role="status">{m.release.unavailable}</p>
					<button type="button" onClick={retry}>
						<RotateCw size={15} />
						{m.design.retry}
					</button>
					<a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
						{m.release.checkFeed} ↗
					</a>
				</div>
			) : (
				<>
					<div className="version-info">
						<span className="status-dot" />
						<strong>{releaseText}</strong>
						{latestRelease?.published_at && <span>{releaseDate}</span>}
					</div>
					<ul aria-label={m.downloadMenu.ariaLabel}>
						{assets.map((asset) => {
							const type = kind(asset.name);
							const Icon =
								type === "portable"
									? Archive
									: type === "other"
										? File
										: Package;
							return (
								<li key={asset.id}>
									<a
										href={asset.browser_download_url}
										download={asset.name}
										rel="noopener noreferrer"
									>
										<Icon className="asset-icon" size={24} />
										<div>
											<b dir="ltr">{asset.name}</b>
											<small>
												{formatFileSize(
													asset.size,
													INTL_LOCALE_MAP[locale],
													m.downloadMenu.unknownSize,
												)}{" "}
												· {m.downloadMenu.descriptions[type]}
											</small>
										</div>
										<Download size={19} />
									</a>
								</li>
							);
						})}
					</ul>
					{latestRelease?.body && (
						<details>
							<summary>
								{m.design.notes}
								<span aria-hidden="true">+</span>
							</summary>
							<div className="prose" dir="ltr" lang="en">
								<Suspense fallback={<progress />}>
									<Markdown
										skipHtml
										disallowedElements={["a", "img"]}
										unwrapDisallowed
									>
										{latestRelease.body}
									</Markdown>
								</Suspense>
							</div>
						</details>
					)}
				</>
			)}
		</div>
	);
}
