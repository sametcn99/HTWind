import { expect, type Page, test } from "@playwright/test";

const releaseStub = {
	tag_name: "v9.9.9-e2e",
	body: "### New clock",
	name: "HTWind 9.9.9 (e2e)",
	published_at: "2026-01-02T12:00:00Z",
	html_url: "https://github.com/sametcn99/HTWind/releases/tag/v9.9.9-e2e",
	assets: [
		{
			id: 1,
			name: "HTWind-Setup-9.9.9.exe",
			size: 1048576,
			browser_download_url:
				"https://github.com/sametcn99/HTWind/releases/download/v9.9.9-e2e/HTWind-Setup-9.9.9.exe",
		},
		{
			id: 2,
			name: "HTWind-Portable-9.9.9.zip",
			size: 524288,
			browser_download_url:
				"https://github.com/sametcn99/HTWind/releases/download/v9.9.9-e2e/HTWind-Portable-9.9.9.zip",
		},
	],
};

async function stubGitHubRelease(page: Page): Promise<void> {
	await page.route("**/api.github.com/**", (route) =>
		route.fulfill({
			status: 200,
			contentType: "application/json",
			body: JSON.stringify(releaseStub),
		}),
	);
}

test.describe("HTWind landing site", () => {
	test.beforeEach(async ({ page }) => {
		await stubGitHubRelease(page);
	});

	test("retry a failed release lookup without leaving the page", async ({
		page,
	}) => {
		await page.route(
			"**/api.github.com/**",
			(route) => route.fulfill({ status: 503, body: "unavailable" }),
			{ times: 1 },
		);
		await page.goto("/en/");
		await page.locator(".button-primary").click();
		await expect(page.locator("dialog .download-empty a")).toHaveAttribute(
			"href",
			"https://github.com/sametcn99/HTWind/releases",
		);
		await page.getByRole("button", { name: "Retry" }).click();
		await expect(page.locator(".download-list li")).toHaveCount(2);
	});

	test("malformed release assets cannot crash the page or expose downloads", async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.route("**/api.github.com/**", (route) =>
			route.fulfill({ json: { ...releaseStub, assets: [null] } }),
		);
		await page.goto("/en/");
		await page.locator(".button-primary").click();
		await expect(page.locator("dialog .download-empty")).toContainText(
			"Release info unavailable",
		);
		await expect(page.locator("dialog [download]")).toHaveCount(0);
		expect(errors).toEqual([]);
	});

	test("cached downloads remain available after reload when GitHub is unavailable", async ({
		page,
	}) => {
		await page.goto("/en/");
		await expect(page.locator(".version")).toHaveText(releaseStub.tag_name);
		await page.route("**/api.github.com/**", (route) =>
			route.fulfill({ status: 429, body: "rate limited" }),
		);
		const refresh = page.waitForResponse(
			(response) =>
				response.url().includes("api.github.com") && response.status() === 429,
		);
		await page.reload();
		await refresh;
		await page.locator(".release").click();
		await expect(page.locator("dialog [download]")).toHaveCount(2);
	});

	test("download dialog supports keyboard, Escape, outside dismissal and notes", async ({
		page,
	}) => {
		await page.goto("/en/");
		const trigger = page.locator(".button-primary");
		await trigger.focus();
		await page.keyboard.press("Enter");
		const dialog = page.locator("dialog.downloads");
		await expect(dialog).toBeVisible();
		await dialog.locator("summary").click();
		await expect(dialog.locator(".prose")).toContainText("New clock");
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(trigger).toBeFocused();
		await trigger.click();
		await page.mouse.click(5, 5);
		await expect(dialog).toBeHidden();
	});

	test("choose and download each latest asset in the current tab", async ({
		page,
	}) => {
		await page.goto("/en/");
		await page.locator(".button-primary").click();
		for (const asset of releaseStub.assets) {
			await page.route(asset.browser_download_url, (route) =>
				route.fulfill({
					headers: {
						"Content-Disposition": `attachment; filename="${asset.name}"`,
					},
					contentType: "application/octet-stream",
					body: "test download",
				}),
			);
			const link = page.getByRole("link", { name: new RegExp(asset.name) });
			await expect(link).toHaveAttribute("href", asset.browser_download_url);
			await expect(link).not.toHaveAttribute("target", "_blank");
			const download = page.waitForEvent("download");
			await link.click();
			expect((await download).suggestedFilename()).toBe(asset.name);
			await expect(page).toHaveURL(/\/en\/$/);
			expect(page.context().pages()).toHaveLength(1);
		}
	});

	test("guide, schema, package and generator stay on site", async ({
		page,
	}) => {
		await page.goto("/en/");
		await page.locator(".button-docs").click();
		const docs = page.locator(".handbook");
		await expect(docs.locator("article")).toContainText("Host Bridge API");
		await docs.getByRole("button", { name: "Package schema" }).click();
		await expect(docs.locator("code")).toContainText("widgetItem");
		await docs.getByRole("button", { name: "Multi-widget example" }).click();
		await expect(docs.locator("option")).toHaveCount(7);
		await docs.locator("select").selectOption("widgets/focus-timer/app.js");
		await expect(docs.locator("code")).toContainText("function");
		const zip = page.waitForEvent("download");
		await docs.locator(".save-zip").click();
		expect((await zip).suggestedFilename()).toBe("multi-widget-package.zip");
		await docs.getByRole("button", { name: /Widget Generator/ }).click();
		await expect(docs.locator("code")).toContainText("System Prompt");
		await expect(docs.locator("a")).toHaveCount(0);
		await page.keyboard.press("Escape");
		await expect(page.locator(".button-docs")).toBeFocused();
	});

	test("live template is sandboxed and source downloads are original", async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
		await page.goto("/en/");
		await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
		const demo = page.locator(".demo");
		await demo.scrollIntoViewIfNeeded();
		await expect(demo.locator("iframe")).toHaveAttribute(
			"sandbox",
			"allow-scripts",
		);
		const frame = page.frameLocator(".demo iframe");
		await expect(frame.locator("#time")).toHaveText(/\d+:\d+:\d+/);
		await demo.locator("select").selectOption({ label: "Tic Tac Toe" });
		await frame.locator("#board > *").first().click();
		await expect(frame.locator("#board")).toContainText("X");
		await demo.locator("select").selectOption({ label: "Weather Widget" });
		await expect(frame.locator("#temp")).toHaveText("18 C");
		await demo.getByRole("button", { name: "View source" }).click();
		await expect(demo.locator("code")).toContainText("api.open-meteo.com");
		await expect(demo.locator("code")).not.toContainText("HTWind-Demo");
		const file = page.waitForEvent("download");
		await demo.getByRole("button", { name: "Download weather.html" }).click();
		expect((await file).suggestedFilename()).toBe("weather.html");
	});

	test("root redirects to the default locale and renders", async ({ page }) => {
		await page.goto("/");
		await page.waitForURL("**/en/**");
		await expect(page).toHaveURL(/\/en\/$/);

		const h1 = page.locator("h1");
		await expect(h1).toHaveCount(1);
		await expect(h1).toContainText(/Your desktop,\s+your way\./i);
		await expect(page).toHaveTitle(/HTWind/);
	});

	test("/tr/ renders Turkish metadata and content", async ({ page }) => {
		await page.goto("/tr/");
		await expect(page.locator("html")).toHaveAttribute("lang", "tr");
		const h1 = page.locator("h1");
		await expect(h1).toHaveCount(1);
		await expect(h1).not.toBeEmpty();
		await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
			"content",
			/tr/i,
		);
	});

	test("/ar/ switches to RTL with Arabic heading", async ({ page }) => {
		await page.goto("/ar/");
		await expect(page.locator("html")).toHaveAttribute("lang", "ar");
		await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
		const h1 = page.locator("h1");
		await expect(h1).toHaveCount(1);
		await expect(h1).not.toBeEmpty();
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			"href",
			/ar/i,
		);
	});

	test("language switcher updates the URL, html lang, and canonical", async ({
		page,
	}) => {
		await page.goto("/en/");
		await expect(page.locator("html")).toHaveAttribute("lang", "en");

		const selector = page.locator("select[aria-label]").first();
		await selector.selectOption("tr");

		await page.waitForURL("**/tr/**");
		await expect(page).toHaveURL(/\/tr\/$/);
		await expect(page.locator("html")).toHaveAttribute("lang", "tr");
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			"href",
			/tr/i,
		);
	});

	test("long German, Polish, Turkish, and Arabic copy has no horizontal page overflow on mobile and tablet", async ({
		page,
	}) => {
		for (const width of [320, 390, 768]) {
			await page.setViewportSize({ width, height: 844 });
			for (const locale of ["de", "pl", "tr", "ar"]) {
				await page.goto(`/${locale}/`);
				const heading = page.locator("h1");
				await expect(heading).toBeVisible();
				if (locale === "ar") {
					await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
				}
				const headingDimensions = await heading.evaluate((element) => ({
					client: element.clientWidth,
					scroll: element.scrollWidth,
				}));
				expect(
					headingDimensions.scroll,
					`${locale} heading at ${width}px should not overflow its container`,
				).toBeLessThanOrEqual(headingDimensions.client);
				const dimensions = await page.evaluate(() => ({
					viewport: document.documentElement.clientWidth,
					content: document.documentElement.scrollWidth,
				}));
				expect(
					dimensions.content,
					`${locale} at ${width}px should not overflow horizontally`,
				).toBeLessThanOrEqual(dimensions.viewport);
			}
		}
	});

	test("accessibility structure has one h1, section headings, skip link, and safe external links", async ({
		page,
	}) => {
		await page.goto("/en/");

		await expect(page.locator("h1")).toHaveCount(1);
		const h2Count = await page.locator("h2").count();
		expect(h2Count).toBeGreaterThanOrEqual(4);

		const faqSection = page.locator(
			'section[aria-labelledby="htwind-faq-heading"]',
		);
		await expect(faqSection).toHaveCount(1);
		await expect(faqSection.locator("h3").first()).toBeVisible();

		const skipLink = page.locator('a[href="#main-content"]');
		await expect(skipLink).toHaveCount(1);
		await expect(page.locator("#main-content")).toHaveCount(1);

		const externalLinks = page.locator('a[target="_blank"]');
		const externalCount = await externalLinks.count();
		expect(externalCount).toBeGreaterThan(0);
		for (let index = 0; index < externalCount; index++) {
			const rel = await externalLinks.nth(index).getAttribute("rel");
			expect(rel ?? "").toContain("noopener");
			expect(rel ?? "").toContain("noreferrer");
		}
	});

	test("gallery selector changes the screenshot and opens a focus-restoring dialog", async ({
		page,
	}) => {
		await page.goto("/en/");
		const gallery = page.locator("#explore");
		const gallerySelector = gallery.locator(".segmented-control");
		await expect(gallerySelector.getByRole("button")).toHaveCount(3);
		const screenshots = [
			{ label: "Library", alt: "HTWind Home - Widget Library" },
			{ label: "Gallery", alt: "HTWind Gallery - Install community widgets" },
			{ label: "Settings", alt: "HTWind Settings - Customization" },
		];
		for (const screenshot of screenshots) {
			const option = gallerySelector.getByRole("button", {
				name: screenshot.label,
			});
			await option.click();
			await expect(option).toHaveAttribute("aria-pressed", "true");
			await expect(gallery.locator(".screenshot-button img")).toHaveAttribute(
				"alt",
				screenshot.alt,
			);
			const displayedImage = gallery.locator(".screenshot-button img");
			await expect
				.poll(() =>
					displayedImage.evaluate(
						(image: HTMLImageElement) =>
							image.complete && image.naturalWidth > 0,
					),
				)
				.toBe(true);
		}
		const galleryButton = gallerySelector.getByRole("button", {
			name: "Gallery",
		});
		await galleryButton.click();
		const screenshotTrigger = gallery.locator(".screenshot-button");

		await screenshotTrigger.click();
		const dialog = page.locator("dialog.screenshot-dialog");
		await expect(dialog).toBeVisible();
		await expect(dialog).toHaveAttribute(
			"aria-label",
			"HTWind Gallery - Install community widgets",
		);
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(screenshotTrigger).toBeFocused();
	});

	test("code tabs switch between the HTML example and widget manifest", async ({
		page,
	}) => {
		await page.goto("/en/");
		const codeTabs = page.locator(".code-tabs");
		const htmlTab = codeTabs.getByRole("button", { name: "clock.html" });
		const manifestTab = codeTabs.getByRole("button", {
			name: "htwind.widget.json",
		});
		await expect(htmlTab).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".code-panel code")).toContainText("setInterval");

		await manifestTab.click();
		await expect(manifestTab).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".code-panel code")).toContainText(
			'"schemaVersion": 1',
		);
		await expect(page.locator(".code-status")).toContainText("JSON");

		await htmlTab.click();
		await expect(htmlTab).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".code-status")).toContainText("HTML");
	});

	test("FAQ keeps nine native disclosures that keyboard users can expand", async ({
		page,
	}) => {
		await page.goto("/en/");
		const faqSection = page.locator(
			'section[aria-labelledby="htwind-faq-heading"]',
		);
		const items = faqSection.locator("details");
		await expect(items).toHaveCount(9);

		const firstItem = items.first();
		const summary = firstItem.locator("summary");
		await summary.focus();
		await page.keyboard.press("Enter");
		await expect(firstItem).toHaveAttribute("open", "");
		await expect(firstItem.locator("p")).toBeVisible();
		await expect(firstItem.locator("p")).not.toBeEmpty();
	});
});

test.describe("Interactive preview", () => {
	test.beforeEach(async ({ page }) => {
		await stubGitHubRelease(page);
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/en/");
		await page.locator(".version").waitFor();
		await page.evaluate(() => document.fonts.ready);
	});
	test("move widgets with the pointer and keyboard, then reset", async ({
		page,
	}) => {
		const grip = page.locator(".clock .grip");
		const position = () =>
			grip.evaluate((el) => {
				const card = el.getBoundingClientRect();
				const stage = el.closest(".stage")?.getBoundingClientRect();
				if (!stage) throw Error("Missing preview");
				return { x: card.x - stage.x, y: card.y - stage.y };
			});
		const start = await position();
		await grip.press("ArrowUp");
		await expect.poll(position).toEqual({ ...start, y: start.y - 10 });
		await grip.hover();
		const box = await grip.boundingBox();
		if (!box) throw Error("Missing clock");
		await page.mouse.down();
		await page.mouse.move(box.x + box.width / 2 + 65, box.y + box.height / 2, {
			steps: 5,
		});
		await page.mouse.up();
		await expect
			.poll(async () => (await position()).x)
			.toBeGreaterThan(start.x + 60);
		await page.getByRole("button", { name: "Reset layout" }).click();
		await expect.poll(position).toEqual(start);
	});
	test("widgets leave the download button clear on narrow laptops", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1050, height: 725 });
		for (const locale of ["en", "uk", "de"]) {
			await page.locator(".language-select").selectOption(locale);
			await expect(page.locator("html")).toHaveAttribute("lang", locale);
			await page.evaluate(() => document.fonts.ready);
			const overlap = await page
				.locator(".button-primary")
				.evaluate((button) => {
					const box = button.getBoundingClientRect();
					return [...document.querySelectorAll(".tile")].some((tile) => {
						const bounds = tile.getBoundingClientRect();
						return (
							box.left < bounds.right &&
							box.right > bounds.left &&
							box.top < bounds.bottom &&
							box.bottom > bounds.top
						);
					});
				});
			expect(overlap, locale).toBe(false);
		}
	});
	test("mobile playback and navigation", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await page.getByRole("button", { name: "Play", exact: true }).click();
		await page.getByRole("button", { name: "Pause", exact: true }).click();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"false",
		);
		await page.locator(".mobile-menu").click();
		await page.getByRole("navigation").getByText("Widgets").click();
		await expect(page.locator("#widgets")).toBeInViewport();
		await expect(page.getByRole("navigation")).toBeHidden();
	});
});

test.describe("Alpine scenery", () => {
	test.beforeEach(async ({ page }) => {
		await stubGitHubRelease(page);
	});
	async function scrollToProgress(page: Page, progress: number) {
		await page.evaluate(
			(fraction) =>
				window.scrollTo({
					top: (document.documentElement.scrollHeight - innerHeight) * fraction,
					behavior: "instant",
				}),
			progress,
		);
	}

	test("the descent moves from peaks through forest to lake without repeating", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/en/");
		const ridges = page.locator(".ridge");
		await expect(ridges).toHaveCount(4);
		const scene = page.locator(".panorama");
		const start = await scene.boundingBox();
		const forest = page.locator(".forest");
		const lake = page.locator(".lake");
		await expect(page.locator(".moon")).toHaveCSS("opacity", "1");
		await expect(forest).toHaveCSS("opacity", "0");
		await expect(lake).toHaveCSS("opacity", "0");
		const layers = page.locator(".ridge,.forest,.valley-fog,.lake");
		const readPositions = () =>
			layers.evaluateAll((items) =>
				items.map((el) => {
					const style = getComputedStyle(el);
					const matrix = new DOMMatrix(style.transform);
					return {
						y: matrix.m42,
						zoom: matrix.a,
						opacity: Number(style.opacity),
					};
				}),
			);
		let previous = await readPositions();
		for (const progress of [0.12, 0.25, 0.45, 0.62, 0.78, 0.91]) {
			await scrollToProgress(page, progress);
			await expect
				.poll(async () =>
					(await readPositions()).some((layer, i) => layer.y < previous[i].y),
				)
				.toBe(true);
			const current = await readPositions();
			for (const [i, layer] of current.entries()) {
				expect(layer.y).toBeLessThanOrEqual(previous[i].y);
				expect(layer.zoom).toBe(1);
				if (i < 4)
					expect(layer.opacity).toBeLessThanOrEqual(previous[i].opacity);
			}
			if (progress === 0.12) expect(current[3].y).toBeLessThan(current[0].y);
			if (progress === 0.45) {
				expect(current.slice(0, 4).every((layer) => layer.opacity === 0)).toBe(
					true,
				);
				expect(current[4].opacity).toBeGreaterThan(0.5);
			}
			expect(await scene.boundingBox()).toEqual(start);
			previous = current;
		}
		await scrollToProgress(page, 1);
		await expect(forest).toHaveCSS("opacity", "0");
		await expect(lake).toHaveCSS("opacity", "1");
		await scrollToProgress(page, 0);
		await expect(page.locator(".moon")).toHaveCSS("opacity", "1");
		await expect(lake).toHaveCSS("opacity", "0");
	});

	test("the pines part and meet again at a different height on desktop and mobile", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/en/");
		await page.evaluate(() => document.fonts.ready);
		const valley = page.locator(".woodland");
		const at = (progress: number) =>
			valley.evaluate(async (element, fraction) => {
				const box = element.getBoundingClientRect();
				scrollBy({
					top: box.top - innerHeight + fraction * (innerHeight + box.height),
					behavior: "instant",
				});
				await new Promise<void>((resolve) =>
					requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
				);
				return Array.from(document.querySelectorAll(".pine"), (pine) => {
					const { x, y, width } = pine.getBoundingClientRect();
					return {
						x,
						y,
						width,
						opacity: Number(getComputedStyle(pine).opacity),
					};
				});
			}, progress);

		for (const [width, height] of [
			[1440, 925],
			[390, 844],
		]) {
			await page.setViewportSize({ width, height });
			const entering = await at(0.2);
			const open = await at(0.47);
			const closing = await at(0.72);
			expect(open[0].x).toBeLessThan(
				Math.min(entering[0].x, closing[0].x) - width * 0.07,
			);
			expect(open[1].x).toBeGreaterThan(
				Math.max(entering[1].x, closing[1].x) + width * 0.07,
			);
			for (const [i, tree] of open.entries()) {
				expect(tree.opacity).toBeGreaterThan(0.9);
				expect(tree.y).toBeLessThan(entering[i].y);
				expect(tree.y).toBeGreaterThan(closing[i].y);
				expect(tree.width).toEqual(entering[i].width);
				expect(tree.width).toEqual(closing[i].width);
			}
			expect(await at(0.47)).toEqual(open);
		}
	});

	test("section entrances follow the viewport and settle before interaction", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 925 });
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/en/");
		await page.evaluate(() => document.fonts.ready);
		const sample = (selector: string, visible: number) =>
			page
				.locator(selector)
				.first()
				.evaluate(async (element, ratio) => {
					let top = 0;
					for (
						let node: HTMLElement | null = element as HTMLElement;
						node;
						node = node.offsetParent as HTMLElement | null
					)
						top += node.offsetTop;
					scrollTo({
						top: top - innerHeight * (1 - ratio),
						behavior: "instant",
					});
					await new Promise<void>((resolve) =>
						requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
					);
					const style = getComputedStyle(element);
					const [x, y = 0] = style.translate.split(" ").map(Number.parseFloat);
					return { x, y, opacity: Number(style.opacity), clip: style.clipPath };
				}, visible);

		expect((await sample(".showcase .section-intro", 0.15)).x).toBeLessThan(0);
		expect((await sample(".gallery-frame", 0.15)).x).toBeGreaterThan(0);
		const rising = await sample(".demo", 0.15);
		expect(rising.y).toBeGreaterThan(25);
		expect(rising.opacity).toBe(1);
		expect((await sample(".demo", 0.8)).y).toBe(0);
		const editor = await sample(".code-panel", 0.15);
		expect(editor.clip).not.toEqual((await sample(".code-panel", 0.8)).clip);
		expect((await sample(".faq-list summary", 0.1)).x).toBeGreaterThan(0);
		expect((await sample(".faq-list summary", 0.5)).x).toBe(0);
	});

	test("the community scene fills the screen before the footer slides in", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/en/");
		await page.evaluate(() => document.fonts.ready);
		for (const [width, height] of [
			[1440, 925],
			[390, 844],
		]) {
			await page.setViewportSize({ width, height });
			const scene = page.locator(".community");
			const footer = page.locator(".site-footer");
			const sheet = page.locator(".footer-sheet");
			await page.locator(".closing").evaluate((el) =>
				scrollTo({
					top: el.getBoundingClientRect().top + scrollY,
					behavior: "instant",
				}),
			);
			await expect(scene).toBeInViewport({ ratio: 0.99 });
			expect((await scene.boundingBox())?.height).toBeGreaterThanOrEqual(
				height,
			);
			await expect(footer).not.toBeInViewport();
			await expect(page.locator("#questions")).not.toBeInViewport();
			await footer.evaluate((el) =>
				scrollBy({
					top:
						el.getBoundingClientRect().top - innerHeight + el.clientHeight / 2,
					behavior: "instant",
				}),
			);
			await expect(sheet).toBeInViewport();
			const y = async () => (await sheet.boundingBox())?.y ?? 0;
			const midway = await y();
			await scrollToProgress(page, 1);
			await expect(sheet).toBeInViewport({ ratio: 0.99 });
			expect(await y()).toBeLessThan(midway);
			await expect(page.locator(".community .get-app")).toBeInViewport();
		}
	});

	test("the demo canvas remains opaque over the landscape", async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: "no-preference" });
		await page.goto("/en/");
		const canvas = page.locator(".demo-stage");
		await canvas.evaluate((el) =>
			el.scrollIntoView({ behavior: "instant", block: "center" }),
		);
		await expect(
			page.frameLocator(".demo iframe").locator("#time"),
		).toBeVisible();
		const box = await canvas.boundingBox();
		if (!box) throw Error("Missing demo canvas");
		const clip = { x: box.x + 10, y: box.y + 10, width: 120, height: 100 };
		const before = await page.screenshot({ clip });
		await page.locator(".alpine").evaluate((el) => {
			el.style.visibility = "hidden";
		});
		expect((await page.screenshot({ clip })).equals(before)).toBe(true);
	});

	test("reduced motion disables landscape animations on mobile", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/tr/");
		await expect(page.locator(".alpine")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await scrollToProgress(page, 0.45);
		for (const layer of await page
			.locator(
				".ridge,.mist,.moon,.forest,.hillside,.pine,.valley-fog,.lake,.gallery-frame,.demo,.capability-list article,.code-panel,.faq-list summary",
			)
			.all()) {
			await expect(layer).toHaveCSS("animation-name", "none");
			await expect(layer).toHaveCSS("transform", "none");
		}
	});
	test("featured widgets and the developer example run on the page", async ({
		page,
	}) => {
		await page.goto("/en/");
		const dock = page.locator(".dock");
		await expect(dock.getByRole("button")).toHaveCount(6);
		await dock.getByRole("button", { name: "Tic Tac Toe" }).click();
		await expect(
			page.frameLocator(".demo iframe").locator("#board"),
		).toBeVisible();
		await expect(page.locator(".demo-picker select")).toHaveValue("1");
		await page.locator(".clock-example").scrollIntoViewIfNeeded();
		await expect(
			page.frameLocator(".clock-example iframe").locator("time"),
		).toHaveText(/\d+:\d+:\d+/);
		await page.locator(".get-app").click();
		await expect(page.locator(".downloads [download]")).toHaveCount(2);
	});
});
