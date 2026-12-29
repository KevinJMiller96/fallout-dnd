
import { settingsManager } from './SettingsManager.js';

class AudioManager {
    constructor() {
        this.audioInstances = new Map();
        this.audioMultipliers = new Map();
    }

    getCategoryVolume(category) {
        const volume = settingsManager.get(`audio.${category}`);

        return typeof volume === 'number'
            ? Math.max(0, Math.min(1, volume))
            : 1;
    }

    play(src, category = 'sfx', options = {}) {
        const {
            loop = false,
            restart = true,
            volume = 1
        } = options;

        const key = `${category}:${src}`;

        let audio = this.audioInstances.get(key);

        if (!audio) {
            audio = new Audio(src);
            audio.preload = 'auto';

            this.audioInstances.set(key, audio);
        }

        this.audioMultipliers.set(key, volume);

        audio.loop = loop;
        audio.volume = Math.max(
            0,
            Math.min(1, this.getCategoryVolume(category) * volume)
        );

        if (restart) {
            audio.currentTime = 0;
        }

        const playback = audio.play();

        if (playback) {
            playback.catch(() => {
                // Browser playback may be blocked or unavailable.
            });
        }

        return audio;
    }

    stop(src, category = 'sfx') {
        const key = `${category}:${src}`;
        const audio = this.audioInstances.get(key);

        if (!audio) return;

        audio.pause();
        audio.currentTime = 0;
    }

    stopAll() {
        for (const audio of this.audioInstances.values()) {
            audio.pause();
            audio.currentTime = 0;
        }
    }

    updateCategory(category) {
        const categoryVolume = this.getCategoryVolume(category);

        for (const [key, audio] of this.audioInstances.entries()) {
            if (key.startsWith(`${category}:`)) {
                const multiplier = this.audioMultipliers.get(key) ?? 1;

                audio.volume = Math.max(
                    0,
                    Math.min(1, categoryVolume * multiplier)
                );
            }
        }
    }
}

export const audioManager = new AudioManager();