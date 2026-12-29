
import '../styles/characterV2.css';
import { OriginSelection } from './screens/OriginSelection.js';
import { audioManager } from '../settings/AudioManager.js';

export class CharacterCreation {
    constructor(container, options = {}) {
        this.container = container || document.body;
        this.onBack = options.onBack ?? (() => {});

        this.isClosing = false;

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
                            ${Array(13).fill('<div class="vent-slot"></div>').join('')}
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

        this.terminalScreen = this.element.querySelector('.terminal-screen');

        this.originSelection = new OriginSelection({
            onNext: (origin) => {
                console.log('Selected origin:', origin);
                this.selectedOrigin = origin;
            }
        });

        this.terminalScreen.appendChild(this.originSelection.element);

        // Power button
        this.powerButton = this.element.querySelector('.power-light');
        this.powerButton.addEventListener('click', this.handleBack);

        // Hover and click sounds
        this.handleHover = (event) => {
            const clickable = event.target.closest(
                'button, a, [role="button"], input[type="button"], input[type="submit"]'
            );

            if (!clickable || !this.element.contains(clickable)) return;

            // Don't play hover sound on the power button
            if (clickable.classList.contains('power-light')) return;

            // Avoid replaying when moving between children of the same button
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

        // ESC returns to main menu
        this.handleEscape = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();

                audioManager.play('/audio/pipboy-back.wav', 'sfx');

                this.handleBack();
            }
        };

        document.addEventListener('keydown', this.handleEscape);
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

        this.element?.remove();
    }
}
