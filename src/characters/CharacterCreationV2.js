
import '../styles/characterV2.css';

import { OriginSelection } from './screens/OriginSelection.js';
import { SpecialSelection } from './screens/SpecialSelection.js';
import { SkillSelection } from './screens/SkillSelection.js';

import { audioManager } from '../settings/AudioManager.js';

export class CharacterCreation {
    constructor(container, options = {}) {
        this.container = container || document.body;
        this.onBack = options.onBack ?? (() => {});

        this.isClosing = false;
        this.currentScreen = 'origin';

        this.selectedOrigin = null;

        this.originSelection = null;
        this.specialSelection = null;
        this.skillSelection = null;

        this.characterData = {
            origin: null,
            special: null,
            skills: null,
            perks: []
        };

        this.element = document.createElement('div');
        this.element.classList.add('character-creation-v2');

        this.element.innerHTML = `
            <div class="terminal-frame">

                <div class="terminal-header">
                    <span>ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM</span>
                    <span>MODEL 2501</span>
                </div>

                <div class="terminal-main">

                    <div class="terminal-bezel">
                        <div class="terminal-screen"></div>
                    </div>

                    <div class="terminal-side-panel">
                        <div class="side-logo">
                            <span>ROBCO</span>
                            <small>INDUSTRIES</small>
                        </div>

                        <div class="vent-panel">
                            ${Array(13).fill(
                                '<div class="vent-slot"></div>'
                            ).join('')}
                        </div>

                        <div class="side-info">
                            INPUT 120VAC 60Hz<br>
                            OUTPUT 12VDC -- 5A<br>
                            MADE IN THE U.S.A.
                        </div>
                    </div>

                </div>

                <div class="terminal-bottom">
                    <button class="power-light" type="button"
                        aria-label="Return to main menu"
                        title="Return to Main Menu">
                    </button>

                    <div class="bottom-branding">
                        <span>ROBCO INDUSTRIES</span>
                        <small>PROPERTY OF VAULT-TEC</small>
                    </div>
                </div>

                <div class="terminal-footer">
                    <span>ROBCO INDUSTRIES</span>
                    <span>PROPERTY OF VAULT-TEC</span>
                </div>

            </div>
        `;

        this.container.appendChild(this.element);


        // CREATE CUSTOM TERMINAL CURSOR

        this.customCursor = document.createElement('div');
        this.customCursor.classList.add('terminal-custom-cursor');

        this.customCursor.innerHTML = `
            <svg viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 1 M2 1 L12 17 L22 8 Z" />
            </svg>
        `;

        //      <path d="M2 1 L1 25 L8 19 L12 29 L16 27 L12 17 L22 17 Z" />

        this.element.appendChild(this.customCursor);

        this.handleCursorMove = (event) => {
            if (event.pointerType === 'touch') return;

            this.customCursor.style.left = `${event.clientX}px`;
            this.customCursor.style.top = `${event.clientY}px`;
        };

        this.element.addEventListener(
            'pointermove',
            this.handleCursorMove
        );


        this.terminalScreen =
            this.element.querySelector('.terminal-screen');

        this.showOriginSelection();

        this.powerButton =
            this.element.querySelector('.power-light');

        this.powerButton.addEventListener('click', this.handleBack);

        this.handleHover = (event) => {
            const clickable = event.target.closest(
                'button, a, [role="button"], input[type="button"], input[type="submit"]'
            );

            if (!clickable || !this.element.contains(clickable)) return;
            if (clickable.classList.contains('power-light')) return;

            if (
                event.relatedTarget &&
                clickable.contains(event.relatedTarget)
            ) return;

            if (clickable.disabled) return;

            audioManager.play('/audio/pipboy-up.wav', 'sfx');
        };

        this.handleClickSound = (event) => {
            const clickable = event.target.closest(
                'button, a, [role="button"], input[type="button"], input[type="submit"]'
            );

            if (!clickable || !this.element.contains(clickable)) return;
            if (clickable.disabled) return;

            audioManager.play('/audio/pipboy-confirm.wav', 'sfx');
        };

        this.element.addEventListener('pointerover', this.handleHover);
        this.element.addEventListener('click', this.handleClickSound);

        this.handleEscape = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();

                audioManager.play('/audio/pipboy-back.wav', 'sfx');

                this.handleBack();
            }
        };

        document.addEventListener('keydown', this.handleEscape);
    }

    showOriginSelection(selectedOriginId = null) {
        this.currentScreen = 'origin';

        this.specialSelection?.destroy();
        this.specialSelection = null;

        this.skillSelection?.destroy();
        this.skillSelection = null;

        this.originSelection?.destroy();

        this.originSelection = new OriginSelection({
            selectedOriginId,

            onNext: (origin) => {
                this.selectedOrigin = origin;
                this.characterData.origin = origin;

                this.showSpecialSelection(origin);
            }
        });

        this.terminalScreen.replaceChildren(
            this.originSelection.element
        );
    }

    showSpecialSelection(origin) {
        this.currentScreen = 'special';

        this.originSelection?.destroy();
        this.originSelection = null;

        this.skillSelection?.destroy();
        this.skillSelection = null;

        this.specialSelection?.destroy();

        this.specialSelection = new SpecialSelection({
            origin,

            onBack: () => {
                this.showOriginSelection(origin.id);
            },

            onNext: (characterData) => {
                console.log('SPECIAL allocation complete:', characterData);

                this.characterData.origin = origin;
                this.characterData.special = characterData.special;
                this.characterData.perks = characterData.perks ?? [];

                this.showSkillSelection(characterData);
            }
        });

        this.terminalScreen.replaceChildren(
            this.specialSelection.element
        );
    }

    showSkillSelection(specialData) {
        this.currentScreen = 'skills';

        this.specialSelection?.destroy();
        this.specialSelection = null;

        this.skillSelection?.destroy();

        // Convert SPECIAL stats into a format the skill calculator
        // can read when calculating Intelligence-based skill points.
        const specialValues = {};

        const stats = specialData.special?.stats ?? [];

        stats.forEach(stat => {
            specialValues[stat.key.toLowerCase()] = stat.value;
        });

        this.skillSelection = new SkillSelection({
            origin: this.selectedOrigin,

            special: specialValues,

            perks: this.characterData.perks,

            // Survivor's additional tag option will be connected
            // when we implement the Survivor perk selection.
            survivorExtraTag: false,

            onBack: () => {
                this.showSpecialSelection(this.selectedOrigin);
            },

            onNext: (skills) => {
                console.log('Skill allocation complete:', skills);

                this.characterData.skills = skills;

                console.log(
                    'CHARACTER CREATION DATA:',
                    this.characterData
                );

                // Next step: perk selection / final character review.
            }
        });

        this.terminalScreen.replaceChildren(
            this.skillSelection.element
        );
    }

    handleBack = () => {
        if (this.isClosing) return;

        this.isClosing = true;

        this.destroy();
        this.onBack();
    };

    destroy() {
        document.removeEventListener('keydown', this.handleEscape);

        this.powerButton?.removeEventListener('click', this.handleBack);

        this.element?.removeEventListener('pointerover', this.handleHover);
        this.element?.removeEventListener('click', this.handleClickSound);

        this.originSelection?.destroy();
        this.specialSelection?.destroy();
        this.skillSelection?.destroy();

        this.originSelection = null;
        this.specialSelection = null;
        this.skillSelection = null;

        this.element?.removeEventListener(
            'pointermove',
            this.handleCursorMove
        );

        this.element?.remove();
    }
}
