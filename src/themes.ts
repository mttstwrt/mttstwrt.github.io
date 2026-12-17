// Every theme the site can wear, as listed in the header's theme menu (ThemeToggle.astro).
// Each style theme's colors, fonts and background live in src/styles/themes.css, keyed by id;
// the base themes' are the default tokens in src/styles/global.css.

export const BASE_THEMES = [
	{ id: 'auto', name: 'System', blurb: "Follows your device's light or dark setting" },
	{ id: 'light', name: 'Light', blurb: 'Clean and bright' },
	{ id: 'dark', name: 'Dark', blurb: 'Easy on the eyes at night' },
	{ id: 'cosmic', name: 'Cosmic', blurb: 'Follows your local sunrise and sunset' },
] as const;

export const STYLE_THEMES = [
	{ id: 'aurora', name: 'Aurora', blurb: 'Northern lights over a starry polar night' },
	{ id: 'abyss', name: 'Abyss', blurb: 'Bioluminescence in the deep sea' },
	{ id: 'synthwave', name: 'Synthwave', blurb: 'A neon sun setting over an endless grid' },
	{ id: 'terminal', name: 'Terminal', blurb: 'Green phosphor on an old CRT' },
	{ id: 'blueprint', name: 'Blueprint', blurb: 'White linework on drafting blue' },
	{ id: 'paper', name: 'Paper', blurb: 'Ink on warm paper, set in serif' },
] as const;

export type Theme = (typeof BASE_THEMES)[number]['id'] | (typeof STYLE_THEMES)[number]['id'];

/** Every value <html data-theme> can hold. No attribute means "auto" (follow the OS). */
export const THEME_IDS: readonly string[] = [...BASE_THEMES, ...STYLE_THEMES]
	.map((theme) => theme.id)
	.filter((id) => id !== 'auto');

export function parseTheme(value: string | null | undefined): Theme {
	return value && THEME_IDS.includes(value) ? (value as Theme) : 'auto';
}
