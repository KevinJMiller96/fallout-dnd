
import { settingsManager } from '../settings/SettingsManager.js';
import { audioManager } from '../settings/AudioManager.js';
import '../styles/settings.css';

export class SettingsScreen {
    constructor(container, options = {}) {
        this.container = container;
        this.onBack = options.onBack ?? (() => {});

        this.element = document.createElement('section');
        this.element.className = 'settings-screen';

        this.render();
        this.container.appendChild(this.element);

        this.handleKeyDown = this.handleKeyDown.bind(this);
        window.addEventListener('keydown', this.handleKeyDown);
    }

    render() {
        const settings = settingsManager.getSettings();

        this.element.innerHTML = `
            <div class="settings-background"></div>
            <div class="settings-scanlines"></div>
            <div class="settings-vignette"></div>

            <header class="settings-header">
                <div class="settings-brand">
                    ROBCO INDUSTRIES
                    <span>UNIFIED OPERATING SYSTEM</span>
                </div>

                <div class="settings-heading">
                    <span>SYSTEM CONFIGURATION</span>
                    <h1>SETTINGS</h1>
                </div>
            </header>

            <main class="settings-content">
                <section class="settings-panel">
                    <div class="settings-section-heading">
                        <span>01</span>
                        AUDIO CONFIGURATION
                    </div>

                    <div class="settings-audio-controls">
                        ${this.createVolumeControl(
                            'SOUND EFFECTS',
                            'sfx',
                            settings.audio.sfx
                        )}

                        ${this.createVolumeControl(
                            'MUSIC',
                            'music',
                            settings.audio.music
                        )}

                        ${this.createVolumeControl(
                            'VOICE',
                            'voice',
                            settings.audio.voice
                        )}
                    </div>

                    <div class="settings-section-heading">
                        <span>02</span>
                        INTERFACE COLOR
                    </div>

                    <div class="settings-themes">
                        ${this.createThemeButton('green', 'GREEN', '#9cff87')}
                        ${this.createThemeButton('blue', 'BLUE', '#75bfff')}
                        ${this.createThemeButton('amber', 'AMBER', '#ffc66d')}
                        ${this.createThemeButton('pink', 'PINK', '#ff91c8')}
                    </div>

                    <div class="settings-section-heading">
                        <span>03</span>
                        DISPLAY OPTIONS
                    </div>

                    <div class="settings-display-options">
                        <label class="settings-toggle">
                            <span>
                                <strong>CRT EFFECTS</strong>
                                <small>Scanlines and screen flicker</small>
                            </span>

                            <input
                                type="checkbox"
                                data-setting="display.crtEffects"
                                ${settings.display.crtEffects ? 'checked' : ''}
                            >
                            <span class="settings-toggle-track"></span>
                        </label>

                        <label class="settings-toggle">
                            <span>
                                <strong>SCREEN ANIMATIONS</strong>
                                <small>Animated backgrounds and transitions</small>
                            </span>

                            <input
                                type="checkbox"
                                data-setting="display.animations"
                                ${settings.display.animations ? 'checked' : ''}
                            >
                            <span class="settings-toggle-track"></span>
                        </label>
                    </div>
                </section>

                <aside class="settings-side-panel">
                    <span class="settings-side-overline">TERMINAL STATUS</span>
                    <h2>CONFIGURATION</h2>
                    <p>
                        Changes are saved automatically to this device.
                        No account synchronization required.
                    </p>

                    <div class="settings-status">
                        <span>LOCAL STORAGE</span>
                        <strong>ACTIVE</strong>
                    </div>

                    <div class="settings-status">
                        <span>DATABASE SYNC</span>
                        <strong>DISABLED</strong>
                    </div>
                </aside>
            </main>

            <footer class="settings-footer">
                <div class="settings-footer-hint">
                    [ESC] BACK
                </div>

                <div class="settings-footer-actions">
                    <button type="button" data-action="reset">
                        RESET DEFAULTS
                    </button>

                    <button type="button" data-action="back">
                        BACK TO MAIN MENU
                    </button>
                </div>
            </footer>
        `;

        this.attachEvents();
    }

    createVolumeControl(label, category, value) {
        const percentage = Math.round(value * 100);

        return `
            <div class="settings-volume">
                <div class="settings-volume-heading">
                    <label for="volume-${category}">${label}</label>
                    <output id="volume-${category}-value">
                        ${percentage}%
                    </output>
                </div>

                <input
                    id="volume-${category}"
                    class="settings-slider"
                    type="range"
                    min="0"
                    max="100"
                    value="${percentage}"
                    data-volume="${category}"
                >
            </div>
        `;
    }

    createThemeButton(theme, label, color) {
        const selected = settingsManager.get('theme') === theme;

        return `
            <button
                type="button"
                class="settings-theme ${selected ? 'selected' : ''}"
                data-theme="${theme}"
                aria-pressed="${selected}"
            >
                <span
                    class="settings-theme-swatch"
                    style="--swatch-color: ${color}"
                ></span>
                <span>${label}</span>
            </button>
        `;
    }

    attachEvents() {
        this.element.querySelectorAll('[data-volume]').forEach(input => {
            input.addEventListener('input', () => {
                const category = input.dataset.volume;
                const volume = Number(input.value) / 100;

                settingsManager.update(`audio.${category}`, volume);
                audioManager.updateCategory(category);

                const output = this.element.querySelector(
                    `#volume-${category}-value`
                );

                output.textContent = `${input.value}%`;
            });
        });

        this.element.querySelectorAll('[data-theme]').forEach(button => {
            button.addEventListener('click', () => {
                settingsManager.setTheme(button.dataset.theme);

                this.element.querySelectorAll('[data-theme]').forEach(item => {
                    const selected = item === button;

                    item.classList.toggle('selected', selected);
                    item.setAttribute('aria-pressed', String(selected));
                });
            });
        });

        this.element.querySelectorAll('[data-setting]').forEach(input => {
            input.addEventListener('change', () => {
                settingsManager.update(
                    input.dataset.setting,
                    input.checked
                );
            });
        });

        this.element.querySelector('[data-action="back"]')
            .addEventListener('click', () => this.goBack());

        this.element.querySelector('[data-action="reset"]')
            .addEventListener('click', () => this.resetSettings());
    }

    resetSettings() {
        settingsManager.reset();

        for (const category of ['sfx', 'music', 'voice']) {
            audioManager.updateCategory(category);
        }

        this.render();
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this.goBack();
        }
    }

    goBack() {
        window.removeEventListener('keydown', this.handleKeyDown);
        this.element.remove();
        this.onBack();
    }

    destroy() {
        window.removeEventListener('keydown', this.handleKeyDown);

        this.settingsScreen?.destroy();

        this.element.remove();
    }
}
