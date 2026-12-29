
import { showCampaignSelection } from './CampaignSelection.js';
import { SettingsScreen } from './Settings.js';
import { Credits } from './Credits.js';
import { CharacterCreation } from '../characters/CharacterCreationV2.js';

import { audioManager } from '../settings/AudioManager.js';

import '../styles/global.css';
import '../styles/credits.css';

export class MainMenu {
    constructor(container, options = {}) {
        this.container = container;
        this.onQuickStart = options.onQuickStart ?? (() => {});

        this.selectedIndex = 0;
        this.screenMode = 'home';

        this.settingsScreen = null;
        this.creditsScreen = null;
        this.characterCreationScreen = null;

        this.menuOptions = [
            { label: 'CONTINUE', action: 'continue' },
            { label: 'CAMPAIGNS', action: 'campaigns' },
            { label: 'CHARACTERS', action: 'characters' },
            { label: 'SETTINGS', action: 'settings' },
            { label: 'CREDITS', action: 'credits' }
        ];

        this.element = document.createElement('div');
        this.element.className = 'main-menu';
        this.element.tabIndex = -1;

        this.handleKeyDown = this.handleKeyDown.bind(this);

        // Start background music after the first user interaction.
        this.startMusicOnInteraction = () => {
            audioManager.play(
                '/audio/fallout_opening.mp3',
                'music',
                {
                    loop: true,
                    restart: false
                }
            );

            this.removeMusicListeners();
        };

        window.addEventListener('pointerdown', this.startMusicOnInteraction);
        window.addEventListener('keydown', this.startMusicOnInteraction);

        this.renderHome();

        this.container.appendChild(this.element);
        window.addEventListener('keydown', this.handleKeyDown);
    }

    removeMusicListeners() {
        window.removeEventListener('pointerdown', this.startMusicOnInteraction);
        window.removeEventListener('keydown', this.startMusicOnInteraction);
    }

    renderHome() {
        this.element.innerHTML = `
            <div class="menu-background"></div>
            <div class="menu-scanlines"></div>
            <div class="menu-vignette"></div>

            <div class="title menu-top-label">
                FALLOUT 25
                <span>KJM Productions</span>
            </div>

            <main class="menu-content">
                <nav class="menu-options" aria-label="Main menu">
                    ${this.menuOptions.map((option, index) => `
                        <button
                            type="button"
                            class="menu-button ${index === this.selectedIndex ? 'selected' : ''}"
                            data-index="${index}"
                            aria-current="${index === this.selectedIndex ? 'true' : 'false'}"
                        >
                            <span>${option.label}</span>
                        </button>
                    `).join('')}
                </nav>
            </main>

            <div class="menu-instructions" style="visibility:hidden;">
                <span>[↑] [↓] = SELECT</span>
                <span>[ENTER] = CONFIRM</span>
                <span>[MOUSE] = SELECT / CONFIRM</span>
            </div>
        `;

        this.attachMenuEvents();
        this.updateSelection(false);
    }

    attachMenuEvents() {
        const buttons = this.element.querySelectorAll('.menu-button');

        buttons.forEach(button => {
            const index = Number(button.dataset.index);

            button.addEventListener('mouseenter', () => {
                this.setSelection(index);
            });

            button.addEventListener('click', () => {
                this.setSelection(index, false);
                this.confirmSelection();
            });
        });
    }

    handleKeyDown(event) {
        if (this.screenMode !== 'home' && this.screenMode !== 'placeholder') {
            return;
        }

        // Don't intercept keyboard input fields.
        const target = event.target;

        if (
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement ||
            target instanceof HTMLSelectElement ||
            target?.isContentEditable
        ) {
            return;
        }

        // Escape returns from the placeholder screen.
        if (event.key === 'Escape' && this.screenMode === 'placeholder') {
            event.preventDefault();
            this.selectedIndex = 0;
            this.renderHome();
            return;
        }

        if (this.screenMode !== 'home') {
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();

            this.setSelection(
                (this.selectedIndex + 1) % this.menuOptions.length
            );
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();

            this.setSelection(
                (this.selectedIndex - 1 + this.menuOptions.length) %
                this.menuOptions.length
            );
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            this.confirmSelection();
        }
    }

    setSelection(index, playSound = true) {
        if (index === this.selectedIndex) {
            return;
        }

        this.selectedIndex = index;
        this.updateSelection(playSound);
    }

    updateSelection(playSound = false) {
        const buttons = this.element.querySelectorAll('.menu-button');

        buttons.forEach((button, index) => {
            const selected = index === this.selectedIndex;

            button.classList.toggle('selected', selected);
            button.setAttribute('aria-current', selected ? 'true' : 'false');
        });

        if (playSound) {
            this.playSelectionSound();
        }
    }

    playSelectionSound() {
        audioManager.play('/audio/pipboy-up.wav', 'sfx');
    }

    playConfirmSound() {
        audioManager.play('/audio/pipboy-confirm.wav', 'sfx');
    }

    confirmSelection() {
        if (this.screenMode !== 'home') {
            return;
        }

        this.playConfirmSound();

        const selectedOption = this.menuOptions[this.selectedIndex];

        if (!selectedOption) {
            return;
        }

        switch (selectedOption.action) {
            case 'continue':
                audioManager.stopAll();
                this.screenMode = 'tabletop';
                this.onQuickStart();
                break;

            case 'campaigns':
                this.screenMode = 'campaigns';

                showCampaignSelection({
                    onBack: () => {
                        this.screenMode = 'home';
                        this.renderHome();
                    }
                });

                break;

            case 'characters':
                this.screenMode = 'character-creation';

                this.characterCreationScreen = new CharacterCreation(this.element, {
                        onBack: () => {
                            this.characterCreationScreen = null;
                            this.screenMode = 'home';
                            this.renderHome();
                        }
                    }
                );

                break;

            case 'settings':
                this.screenMode = 'settings';
                this.element.innerHTML = '';

                this.settingsScreen = new SettingsScreen(this.element, {
                    onBack: () => {
                        this.settingsScreen = null;
                        this.screenMode = 'home';
                        this.renderHome();
                    }
                });

                break;

            case 'credits':
                this.screenMode = 'credits';

                this.creditsScreen = new Credits(this.container, {
                    onBack: () => {
                        this.creditsScreen = null;
                        this.screenMode = 'home';
                        this.renderHome();
                    }
                });

                break;
        }
    }

    showPlaceholder(title, message) {
        this.screenMode = 'placeholder';

        this.element.innerHTML = `
            <div class="menu-background"></div>
            <div class="menu-scanlines"></div>

            <main class="placeholder-screen">
                <div class="menu-overline">FALLOUT SITE TERMINAL</div>

                <h2>${title}</h2>

                <div class="menu-divider"></div>

                <p>${message}</p>

                <button
                    type="button"
                    class="menu-button back-button"
                    data-action="back"
                >
                    <span class="menu-arrow">◀</span>
                    BACK TO MAIN MENU
                </button>
            </main>

            <div class="menu-instructions">
                <span>[MOUSE] = CONFIRM</span>
                <span>[ESC] = BACK</span>
            </div>

            <footer class="menu-footer">
                <span>VAULT-TEC INDUSTRIES</span>
                <span class="menu-status">● SYSTEM ONLINE</span>
            </footer>
        `;

        this.element.querySelector('[data-action="back"]')
            .addEventListener('click', () => {
                this.selectedIndex = 0;
                this.renderHome();
            });
    }

    destroy() {
        // Remove all listeners owned by the main menu.
        window.removeEventListener('keydown', this.handleKeyDown);
        this.removeMusicListeners();

        // Clean up any active child screens.
        this.settingsScreen?.destroy();
        this.creditsScreen?.destroy();
        this.characterCreationScreen?.destroy();

        this.settingsScreen = null;
        this.creditsScreen = null;
        this.characterCreationScreen = null;

        this.element.remove();
    }
}
