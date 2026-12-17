import { useEffect, useMemo, useState } from "react";
import { LATEST_RELEASE_API_URL } from "../config/constants";
import type { GitHubRelease } from "../config/types";
import { interpolate } from "../i18n/interpolate";
import { INTL_LOCALE_MAP, type LocaleCode } from "../i18n/locales";
import type { LocaleMessages } from "../i18n/types";
import { formatReleaseDate } from "../lib/formatters";
import { isGitHubRelease } from "../lib/releases";
import { readCachedRelease, writeCachedRelease } from "../lib/storage";

export function useLatestRelease(locale: LocaleCode, messages: LocaleMessages) {
	const [attempt, setAttempt] = useState(0);
	const [latestRelease, setLatestRelease] = useState<GitHubRelease | null>(() =>
		readCachedRelease(),
	);
	const [isLoadingRelease, setIsLoadingRelease] = useState(
		() => readCachedRelease() === null,
	);

	useEffect(() => {
		const abortController = new AbortController();
		const cachedRelease = readCachedRelease();

		async function loadLatestRelease(): Promise<void> {
			try {
				const response = await fetch(LATEST_RELEASE_API_URL, {
					signal: AbortSignal.any([
						abortController.signal,
						AbortSignal.timeout(12000),
					]),
					headers: {
						Accept: "application/vnd.github+json",
					},
				});

				if (!response.ok) {
					throw new Error(`GitHub API failed with status ${response.status}`);
				}

				const payload: unknown = await response.json();
				abortController.signal.throwIfAborted();
				if (!isGitHubRelease(payload)) {
					throw new Error("GitHub API returned an invalid release");
				}
				setLatestRelease(payload);
				writeCachedRelease(payload);
			} catch {
				if (!abortController.signal.aborted && !cachedRelease) {
					setLatestRelease(null);
				}
			} finally {
				if (!abortController.signal.aborted) {
					setIsLoadingRelease(false);
				}
			}
		}

		const fetchTimer = window.setTimeout(
			() => {
				void loadLatestRelease();
			},
			attempt ? 0 : cachedRelease ? 1200 : 350,
		);

		return () => {
			window.clearTimeout(fetchTimer);
			abortController.abort();
		};
	}, [attempt]);

	const releaseText = useMemo(() => {
		if (isLoadingRelease) {
			return messages.release.loadingLatest;
		}

		if (!latestRelease?.tag_name) {
			return messages.release.unavailable;
		}

		return latestRelease.tag_name;
	}, [
		isLoadingRelease,
		latestRelease,
		messages.release.loadingLatest,
		messages.release.unavailable,
	]);

	const releaseDate = useMemo(() => {
		if (!latestRelease?.published_at) {
			return messages.release.checkFeed;
		}

		return interpolate(messages.release.publishedOn, {
			date: formatReleaseDate(
				latestRelease.published_at,
				INTL_LOCALE_MAP[locale],
				messages.release.unknownDate,
			),
		});
	}, [
		latestRelease,
		locale,
		messages.release.checkFeed,
		messages.release.publishedOn,
		messages.release.unknownDate,
	]);

	const latestAssets = useMemo(() => {
		if (!latestRelease?.assets?.length) {
			return [];
		}

		return latestRelease.assets.filter((asset) =>
			asset.browser_download_url.startsWith(
				"https://github.com/sametcn99/HTWind/releases/download/",
			),
		);
	}, [latestRelease]);

	return {
		retry: () => {
			setIsLoadingRelease(true);
			setAttempt((n) => n + 1);
		},
		latestRelease,
		isLoadingRelease,
		releaseText,
		releaseDate,
		latestAssets,
	};
}
