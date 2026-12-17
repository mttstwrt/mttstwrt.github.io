// Set up by the inline script in src/scripts/cosmic-theme.js.
interface Window {
	cosmicTheme?: {
		render(date?: Date): void;
		start(): void;
		stop(): void;
	};
}
