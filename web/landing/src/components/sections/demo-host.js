// Injected only into the isolated preview frame. No command is executed.
(() => {
	const media = {
		title: "Daybreak",
		artist: "HTWind",
		playbackStatus: "Playing",
		endTimeSeconds: 180,
	};
	const home = "C:\\Users\\Demo";
	let clipboard = "Hello from HTWind";
	let note = "Welcome to the HTWind preview.";
	const processes = ["HTWind", "Explorer", "Notepad", "Terminal"].map(
		(name, index) => ({
			name,
			processId: 1400 + index,
			workingSetBytes: 2 ** (27 - index),
		}),
	);
	const disks = [
		{
			name: "C:\\",
			label: "Windows",
			driveType: "Fixed",
			isReady: true,
			usedPercent: 42,
			usedBytes: 215e9,
			totalBytes: 512e9,
		},
	];
	function sample(script) {
		if (script.includes("TotalBytesReceived"))
			return { totalBytesReceived: 257000000, totalBytesSent: 135000000 };
		if (script.includes("SpeedBitsPerSecond"))
			return [{ name: "Wi-Fi", status: "Up", speedBitsPerSecond: 866000000 }];
		if (script.includes("RoundtripTimeMs"))
			return { status: "Success", roundtripTimeMs: 18 };
		if (script.includes("GetHostAddresses"))
			return {
				hostName: "HTWind-Demo",
				addresses: ["192.0.2.14", "2001:db8::1"],
			};
		if (script.includes("Get-ChildItem"))
			return {
				items: ["Documents", "Music", "clock.html"].map((name, index) => ({
					name,
					path: `${home}\\${name}`,
					isDirectory: index < 2,
				})),
			};
		if (script.includes("GetFolderPath"))
			return {
				desktop: `${home}\\Desktop`,
				documents: `${home}\\Documents`,
				userProfile: home,
				tempPath: "C:\\Temp",
				currentDirectory: home,
			};
		if (script.includes("GetDrives")) return { roots: disks };
		if (script.includes("Test-Path"))
			return { exists: true, isDirectory: true };
		if (script.includes("Get-Clipboard")) return { Text: clipboard };
		if (script.includes("Set-Clipboard")) {
			clipboard = document.querySelector("textarea")?.value ?? "";
			if (script.includes("Set-Clipboard -Value ''")) clipboard = "";
			return { Length: clipboard.length };
		}
		if (script.includes("FromBase64String"))
			note = document.querySelector("textarea").value;
		if (script.includes("ReadAllText")) return { text: note };
		if (script.includes("LocalIso"))
			return {
				localIso: new Date().toISOString(),
				utcIso: new Date().toISOString(),
				timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			};
		if (script.includes("MainWindowTitle")) return media;
		if (script.includes("Get-Process")) return processes;
		if (script.includes("Start-Process")) return { processId: 1500 };
		return {};
	}
	window.HTWind = {
		async invoke(command, { script = "", action } = {}) {
			if (command === "media.session") {
				if (action === "toggle")
					media.playbackStatus =
						media.playbackStatus === "Playing" ? "Paused" : "Playing";
				if (action === "next" || action === "previous")
					media.title = media.title === "Daybreak" ? "Alpine" : "Daybreak";
				return { media, succeeded: true };
			}
			if (command === "audio.visualizer")
				return {
					audio: {
						peakLevel: 0.6,
						bands: Array.from(
							{ length: 16 },
							(_, i) => 0.5 + 0.4 * Math.sin(Date.now() / 230 + i),
						),
					},
				};
			if (command === "system.metrics")
				return {
					machineName: "HTWind-Demo",
					osVersion: "Windows 11",
					uptimeSeconds: 12000,
					cpuLoadPercent: 25 + 9 * Math.sin(Date.now() / 1100),
					processCount: 124,
					memoryUsedBytes: 8 * 2 ** 30,
					memoryTotalBytes: 16 * 2 ** 30,
					memoryUsedPercent: 50,
					networkBytesReceivedPerSecond: 4200000,
					networkBytesSentPerSecond: 700000,
					disks,
					topProcesses: processes,
				};
			return {
				exitCode: 0,
				timedOut: false,
				output: script.includes("ConvertTo-Json")
					? JSON.stringify(sample(script))
					: "Demo · No system commands executed.",
			};
		},
	};
	Object.defineProperty(navigator, "geolocation", {
		value: {
			getCurrentPosition: (done) =>
				done({ coords: { latitude: 41, longitude: 29 } }),
		},
	});
	window.fetch = async () => ({
		ok: true,
		json: async () => ({
			current: { temperature_2m: 18, weather_code: 2, wind_speed_10m: 12 },
		}),
	});
})();
