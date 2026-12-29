
const STORAGE_KEY = 'fallout-site-settings';

export const DEFAULT_SETTINGS = {
    audio: {
        sfx: 0.8,
        music: 0.65,
        voice: 1.0
    },
    theme: 'green',
    display: {
        crtEffects: true,
        animations: true
    }
};

const VALID_THEMES = ['green', 'blue', 'amber', 'pink'];

class SettingsManager {
    constructor() {
        this.settings = this.load();
        this.apply();
    }

    load() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return structuredClone(DEFAULT_SETTINGS);
            }

            const parsed = JSON.parse(saved);

            return {
                audio: {
                    ...DEFAULT_SETTINGS.audio,
                    ...parsed.audio
                },
                theme: VALID_THEMES.includes(parsed.theme)
                    ? parsed.theme
                    : DEFAULT_SETTINGS.theme,
                display: {
                    ...DEFAULT_SETTINGS.display,
                    ...parsed.display
                }
            };
        } catch (error) {
            console.warn('Unable to load settings. Using defaults.', error);
            return structuredClone(DEFAULT_SETTINGS);
        }
    }

    save() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(this.settings)
            );
        } catch (error) {
            console.warn('Unable to save settings.', error);
        }
    }

    getSettings() {
        return structuredClone(this.settings);
    }

    get(path) {
        return path.split('.').reduce(
            (value, key) => value?.[key],
            this.settings
        );
    }

    update(path, value) {
        const keys = path.split('.');
        const setting = keys.pop();

        const target = keys.reduce(
            (object, key) => object[key],
            this.settings
        );

        target[setting] = value;

        this.save();
        this.apply();

        return this.getSettings();
    }

    setTheme(theme) {
        if (!VALID_THEMES.includes(theme)) return;

        this.update('theme', theme);
    }

    reset() {
        this.settings = structuredClone(DEFAULT_SETTINGS);
        this.save();
        this.apply();

        return this.getSettings();
    }

    apply() {
        const root = document.documentElement;

        root.dataset.falloutTheme = this.settings.theme;
        root.dataset.crtEffects = String(
            this.settings.display.crtEffects
        );
        root.dataset.animations = String(
            this.settings.display.animations
        );
    }
}

export const settingsManager = new SettingsManager();
