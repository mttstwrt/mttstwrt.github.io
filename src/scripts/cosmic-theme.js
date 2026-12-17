// Cosmic theme: a soft, blurred horizon with a light that travels along it through the day,
// entering from the left at sunrise and sinking off the right at sunset, with a flare streak,
// halo, beams and a reflection below the horizon. Light from sunrise to sunset, dark otherwise,
// with stars late at night.
//
// The palette is written for a 12-hour day (07:00 to 19:00). The real day is mapped onto it:
// sunrise is 07:00, sunset 19:00, and the night is stretched or squeezed to fill the rest, so
// colors, stars and the light/dark switch all follow the actual sun.
//
// BaseHead inlines this file as-is (no bundling, no TypeScript) so that the first paint already
// has the right scheme and colors. ThemeToggle drives it through window.cosmicTheme.
(() => {
	const root = document.documentElement;
	const DAY_START = 7;
	const DAY_END = 19;
	const RAD = Math.PI / 180;
	// Apparent sunrise/sunset: the sun's centre is this far below the horizon (refraction + disc).
	const HORIZON = -0.833;

	// Where the visitor roughly is. ThemeToggle stores an estimate from the time zone name
	// (see time-zone-location.ts); until it has, guess from the UTC offset alone.
	function location() {
		try {
			const saved = JSON.parse(localStorage.getItem('cosmic-location') || 'null');
			if (saved && saved.tz === Intl.DateTimeFormat().resolvedOptions().timeZone) return saved;
		} catch {}
		const year = new Date().getFullYear();
		const jan = -new Date(year, 0, 1).getTimezoneOffset();
		const jul = -new Date(year, 6, 1).getTimezoneOffset();
		// Standard time is the smaller offset; daylight saving in January means the south.
		return { lat: jan > jul ? -35 : 40, lon: Math.min(jan, jul) / 4 };
	}

	// Today's sunrise and sunset in local clock hours (low-precision formulas, good to a few
	// minutes), or { polar: 'day' | 'night' } when the sun doesn't rise or set at all.
	function sunTimes(date, lat, lon) {
		const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
		const d = noon.getTime() / 864e5 - 10957.5; // days since J2000.0
		const g = (357.529 + 0.98560028 * d) * RAD;
		const meanLongitude = 280.459 + 0.98564736 * d;
		const l = (meanLongitude + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
		const e = (23.439 - 3.6e-7 * d) * RAD;
		const dec = Math.asin(Math.sin(e) * Math.sin(l));
		const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / RAD;
		const equationOfTime = ((((meanLongitude - ra) % 360) + 540) % 360) - 180; // degrees
		const solarNoon = 12 - (lon + equationOfTime) / 15 - noon.getTimezoneOffset() / 60;
		const cosHalfDay = (Math.sin(HORIZON * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec));
		if (cosHalfDay > 1) return { polar: 'night' };
		if (cosHalfDay < -1) return { polar: 'day' };
		const halfDay = Math.acos(cosHalfDay) / RAD / 15;
		return { sunrise: solarNoon - halfDay, sunset: solarNoon + halfDay };
	}

	// The palette hour for a moment: 7 at sunrise, 19 at sunset, 31 at the next sunrise.
	function paletteHour(date) {
		const { lat, lon } = location();
		const hour = date.getHours() + date.getMinutes() / 60;
		const sun = sunTimes(date, lat, lon);
		// Midnight sun: low (dawn/dusk colors) at midnight, highest at noon. Polar night: deepest
		// at midnight, twilight colors around noon.
		if (sun.polar === 'day') return DAY_START + hour / 2;
		if (sun.polar === 'night') return DAY_END + ((hour + 12) % 24) / 2;
		const { sunrise, sunset } = sun;
		const night = 24 - (sunset - sunrise);
		if (hour < sunrise) return DAY_END + (12 * (hour + 24 - sunset)) / night;
		if (hour < sunset) return DAY_START + (12 * (hour - sunrise)) / (sunset - sunrise);
		return DAY_END + (12 * (hour - sunset)) / night;
	}

	// Keyframes by palette hour (see paletteHour): [hour, [sky top, sky at the horizon, water just
	// below it, water at the bottom, sun halo, flare core, horizon band]], in oklch; the last three
	// carry an alpha. Day looks stay light (L 0.93 to 0.94: saturated apricot needs more lightness
	// than a neutral for the same contrast, with lighter-still light on top) and night looks dark
	// (L <= 0.40), so text keeps WCAG AA contrast over any mix of them.
	const DAY = [
		[7, [[0.94, 0.035, 65], [0.932, 0.06, 52], [0.935, 0.055, 42], [0.935, 0.045, 42], [0.96, 0.06, 80, 0.85], [1, 0.015, 95, 1], [0.935, 0.06, 40, 0.8]]],
		[10, [[0.94, 0.03, 75], [0.93, 0.055, 65], [0.93, 0.055, 55], [0.93, 0.045, 55], [0.965, 0.05, 90, 0.85], [1, 0.01, 100, 1], [0.93, 0.06, 52, 0.7]]],
		[13, [[0.94, 0.03, 80], [0.93, 0.05, 72], [0.928, 0.05, 62], [0.93, 0.04, 60], [0.97, 0.045, 95, 0.85], [1, 0.01, 100, 1], [0.93, 0.055, 58, 0.6]]],
		[16.5, [[0.94, 0.035, 65], [0.932, 0.06, 55], [0.935, 0.055, 45], [0.935, 0.045, 45], [0.96, 0.06, 75, 0.85], [1, 0.015, 90, 1], [0.935, 0.06, 42, 0.75]]],
		[19, [[0.94, 0.04, 55], [0.935, 0.06, 45], [0.94, 0.055, 38], [0.94, 0.045, 32], [0.955, 0.065, 65, 0.85], [1, 0.02, 80, 1], [0.94, 0.06, 35, 0.8]]],
	];
	// The night runs past midnight, so its hours go from 19 to 31 (07:00 the next morning).
	// Charcoal throughout; the warmth comes from the light itself, as an ember at dusk and dawn.
	const NIGHT = [
		[19, [[0.19, 0.015, 50], [0.22, 0.03, 45], [0.2, 0.025, 40], [0.165, 0.015, 40], [0.3, 0.08, 50, 0.85], [0.4, 0.06, 70, 1], [0.1, 0.008, 50, 0.8]]],
		[21, [[0.18, 0.01, 60], [0.2, 0.015, 50], [0.185, 0.012, 50], [0.16, 0.01, 50], [0.25, 0.05, 50, 0.45], [0.33, 0.04, 60, 0.4], [0.1, 0.005, 50, 0.6]]],
		[24, [[0.17, 0.012, 260], [0.19, 0.015, 250], [0.17, 0.012, 250], [0.155, 0.01, 250], [0.24, 0.03, 250, 0], [0.26, 0.02, 250, 0], [0.1, 0.005, 250, 0.5]]],
		[27, [[0.17, 0.014, 255], [0.19, 0.016, 250], [0.17, 0.013, 250], [0.155, 0.01, 250], [0.24, 0.03, 250, 0], [0.26, 0.02, 250, 0], [0.1, 0.005, 250, 0.5]]],
		[29.5, [[0.18, 0.01, 50], [0.2, 0.015, 45], [0.185, 0.012, 45], [0.16, 0.01, 45], [0.25, 0.05, 50, 0.45], [0.33, 0.04, 60, 0.45], [0.1, 0.005, 45, 0.6]]],
		[31, [[0.19, 0.015, 45], [0.22, 0.03, 45], [0.2, 0.025, 40], [0.165, 0.015, 35], [0.3, 0.08, 55, 0.85], [0.4, 0.06, 70, 1], [0.1, 0.008, 50, 0.8]]],
	];

	// Where the light is along the horizon, in % of the window width. It crosses during the day,
	// sinks off the right after sunset and comes back in from the left before sunrise; it jumps
	// across at midnight, when it's invisible.
	function sunX(hour) {
		if (hour < DAY_END) return -8 + (116 * (hour - DAY_START)) / 12;
		if (hour < 24) return 108 + (17 * (hour - DAY_END)) / 5;
		return -25 + (17 * (hour - 24)) / 7;
	}

	const clamp01 = (value) => Math.min(1, Math.max(0, value));
	const mix = (a, b, t) => a + (b - a) * t;
	// Blend in oklab rather than oklch: going round the hue wheel would send a warm-to-blue
	// blend through green.
	const toLab = ([l, c, h, alpha]) => [l, c * Math.cos(h * RAD), c * Math.sin(h * RAD), alpha];

	function palette(frames, hour) {
		let i = 0;
		while (i < frames.length - 2 && hour > frames[i + 1][0]) i++;
		const [h0, from] = frames[i];
		const [h1, to] = frames[i + 1];
		const t = clamp01((hour - h0) / (h1 - h0));
		return from.map((color, k) => {
			const a = toLab(color);
			const b = toLab(to[k]);
			const lab = `${mix(a[0], b[0], t).toFixed(3)} ${mix(a[1], b[1], t).toFixed(4)} ${mix(a[2], b[2], t).toFixed(4)}`;
			return color.length > 3 ? `oklab(${lab} / ${mix(a[3], b[3], t).toFixed(2)})` : `oklab(${lab})`;
		});
	}

	const PROPERTIES = [
		'--sky-top', '--sky-horizon', '--sea', '--sea-bottom',
		'--sun-glow', '--sun-core', '--horizon-band', '--sun-x', '--stars',
	];

	let timer = 0;
	let current = '';

	function render(date = new Date()) {
		const hour = paletteHour(date); // 7 to 31
		const daylight = hour < DAY_END ? 'day' : 'night';
		const [top, horizon, sea, seaBottom, glow, core, band] = palette(daylight === 'day' ? DAY : NIGHT, hour);

		// Stars fade in over the first sixth of the night and out before dawn.
		const stars = clamp01(Math.min((hour - 19) / 2, (30.5 - hour) / 2));

		const values = {
			'--sky-top': top,
			'--sky-horizon': horizon,
			'--sea': sea,
			'--sea-bottom': seaBottom,
			'--sun-glow': glow,
			'--sun-core': core,
			'--horizon-band': band,
			'--sun-x': `${sunX(hour).toFixed(2)}%`,
			'--stars': stars.toFixed(3),
		};

		const apply = () => {
			root.dataset.daylight = daylight;
			for (const name of PROPERTIES) root.style.setProperty(name, values[name]);
		};
		// Cross-fade when the page flips between light and dark while it is open.
		const flip = current && current !== daylight;
		current = daylight;
		if (flip && document.startViewTransition && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
			document.startViewTransition(apply);
		} else {
			apply();
		}
	}

	const active = () => root.dataset.theme === 'cosmic';

	window.cosmicTheme = {
		render,
		start() {
			current = '';
			render();
			clearInterval(timer);
			timer = setInterval(() => document.hidden || render(), 60e3);
		},
		stop() {
			clearInterval(timer);
			current = '';
			delete root.dataset.daylight;
			for (const name of PROPERTIES) root.style.removeProperty(name);
		},
	};

	// Catch up after the tab was in the background or the page came back from the bfcache.
	document.addEventListener('visibilitychange', () => !document.hidden && active() && render());
	addEventListener('pageshow', (event) => event.persisted && active() && render());

	if (active()) window.cosmicTheme.start();
})();
