import { lazy, Suspense, useEffect, useState } from "react";
import i18n from "./i18n/setup";
import "./App.css";

import { AlpineBackdrop } from "./components/AlpineBackdrop";
import { Dialog } from "./components/Dialog";
import { Downloads } from "./components/hero/Downloads";
import { HeroSection } from "./components/hero/HeroSection";
import { Banner } from "./components/layout/Banner";
import { Footer } from "./components/layout/Footer";
import { ScreenshotLightbox } from "./components/media/ScreenshotLightbox";
import {
	AppShowcase,
	BuilderSection,
	FaqSection,
	ProductFacts,
	WidgetCollection,
} from "./components/sections/LandingSections";
import type { ScreenshotItem } from "./config/types";
import { useHeadMetadata } from "./hooks/useHeadMetadata";
import { useLatestRelease } from "./hooks/useLatestRelease";
import { LocaleProvider } from "./i18n/LocaleContext";
import {
	buildLocalizedPath,
	DEFAULT_LOCALE,
	getLocaleFromPath,
	type LocaleCode,
	normalizeLocale,
} from "./i18n/locales";
import { getLocaleMessages } from "./i18n/resources";
import { readSavedLocale, writeSavedLocale } from "./lib/storage";

const Handbook = lazy(() => import("./components/Handbook"));
function getResolvedLocale(): LocaleCode {
	return (
		normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ?? DEFAULT_LOCALE
	);
}

function App() {
	const [locale, setLocale] = useState<LocaleCode>(() => getResolvedLocale());
	const messages = getLocaleMessages(locale);
	const [selectedImage, setSelectedImage] = useState<ScreenshotItem | null>(
		null,
	);
	const release = useLatestRelease(locale, messages);
	const [panel, setPanel] = useState<"docs" | "downloads" | null>(null);
	const openDocs = () => setPanel("docs");
	const openDownloads = () => setPanel("downloads");

	useHeadMetadata(locale, messages);

	useEffect(() => {
		void i18n.changeLanguage(locale);
		writeSavedLocale(locale);

		const currentPathLocale = getLocaleFromPath(window.location.pathname);
		if (currentPathLocale === locale) {
			return;
		}

		const targetPath = buildLocalizedPath(
			locale,
			window.location.pathname,
			window.location.search,
			window.location.hash,
		);

		window.history.replaceState(null, "", targetPath);
	}, [locale]);

	useEffect(() => {
		function handlePopState() {
			const pathLocale = getLocaleFromPath(window.location.pathname);
			const nextLocale = pathLocale ?? readSavedLocale() ?? getResolvedLocale();

			setLocale((currentLocale) =>
				currentLocale === nextLocale ? currentLocale : nextLocale,
			);
		}

		window.addEventListener("popstate", handlePopState);
		return () => {
			window.removeEventListener("popstate", handlePopState);
		};
	}, []);

	function changeLocale(nextLocale: LocaleCode) {
		if (nextLocale === locale) {
			return;
		}

		void i18n.changeLanguage(nextLocale);
		writeSavedLocale(nextLocale);
		const targetPath = buildLocalizedPath(
			nextLocale,
			window.location.pathname,
			window.location.search,
			window.location.hash,
		);

		window.history.pushState(null, "", targetPath);
		setLocale(nextLocale);
	}

	return (
		<LocaleProvider locale={locale} changeLocale={changeLocale}>
			<div className="site" id="top">
				<AlpineBackdrop />
				<a href="#main-content" className="skip-link">
					{messages.a11y.skipToContent}
				</a>
				<Banner openDocs={openDocs} />
				<main id="main-content" tabIndex={-1}>
					<HeroSection
						isLoadingRelease={release.isLoadingRelease}
						releaseText={release.releaseText}
						releaseDate={release.releaseDate}
						openDownloads={openDownloads}
					/>
					<ProductFacts />
					<AppShowcase onSelectImage={setSelectedImage} />
					<div className="woodland">
						<WidgetCollection />
						<BuilderSection openDocs={openDocs} />
					</div>
					<FaqSection />
				</main>
				<Footer openDownloads={openDownloads} />
				{panel && (
					<Dialog
						name={panel}
						title={
							panel === "docs"
								? messages.design.navBuild
								: messages.design.download
						}
						close={() => setPanel(null)}
					>
						{panel === "docs" ? (
							<Suspense fallback={<progress />}>
								<Handbook />
							</Suspense>
						) : (
							<Downloads {...release} />
						)}
					</Dialog>
				)}
				<ScreenshotLightbox
					selectedImage={selectedImage}
					onClose={() => setSelectedImage(null)}
				/>
			</div>
		</LocaleProvider>
	);
}

export default App;
