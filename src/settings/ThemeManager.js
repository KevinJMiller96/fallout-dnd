
const STORAGE_KEY = 'fallout-site-theme';

const AVAILABLE_THEMES = [
    'green',
    'blue',
    'amber',
    'pink'
];

export class ThemeManager {
    static getTheme() {
        const savedTheme = localStorage.getItem(STORAGE_KEY);

        return AVAILABLE_THEMES.includes(savedTheme)
            ? savedTheme
            : 'green';
    }

    static setTheme(theme) {
        if (!AVAILABLE_THEMES.includes(theme)) {
            console.warn(`Unknown theme: ${theme}`);
            return;
        }

        document.documentElement.dataset.falloutTheme = theme;

        localStorage.setItem(STORAGE_KEY, theme);
    }

    static initialize() {
        this.setTheme(this.getTheme());
    }
}
