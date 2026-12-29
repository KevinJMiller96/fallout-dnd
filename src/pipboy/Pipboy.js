
import { audioManager } from '../settings/AudioManager.js';

import '../styles/pipboy.css';

export class PipBoy {
    constructor(container) {
        this.container = container;
        this.isOpen = false;
        this.isVisible = false;

        this.activeTab = 'RADIO';
        this.radioEnabled = false;
        this.radioTrack = '/audio/fallout_opening.mp3';

        this.element = document.createElement('div');
        this.element.className = 'pipboy-screen';

        this.element.innerHTML = `
            <div class="pipboy-frame">

                <header class="pipboy-header">
                    <div class="pipboy-brand">ROBCO INDUSTRIES</div>
                    <div class="pipboy-model">
                        PERSONAL INFORMATION PROCESSOR
                    </div>
                </header>

                <nav class="pipboy-navigation">
                    <button class="pipboy-nav-button" data-tab="STATUS">STATUS</button>
                    <button class="pipboy-nav-button" data-tab="INVENTORY">INVENTORY</button>
                    <button class="pipboy-nav-button" data-tab="DATA">DATA</button>
                    <button class="pipboy-nav-button" data-tab="MAP">MAP</button>
                    <button class="pipboy-nav-button active" data-tab="RADIO">RADIO</button>
                </nav>

                <main class="pipboy-content"></main>

                <footer class="pipboy-footer">
                    <span>VAULT-TEC</span>
                    <span>ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM</span>
                    <span>TAB // CLOSE</span>
                </footer>

            </div>
        `;

        this.navigationButtons = this.element.querySelectorAll(
            '.pipboy-nav-button'
        );

        this.navigationButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.setActiveTab(button.dataset.tab);
            });
        });

        this.content = this.element.querySelector('.pipboy-content');

        this.setActiveTab('RADIO');

        this.container.appendChild(this.element);
        this.element.style.display = 'none';
    }

    setActiveTab(tab) {
        this.activeTab = tab;

        this.navigationButtons.forEach(button => {
            button.classList.toggle(
                'active',
                button.dataset.tab === tab
            );
        });

        if (tab === 'RADIO') {
            this.renderRadio();
        } else {
            this.content.innerHTML = `
                <div class="pipboy-placeholder">
                    <h2>${tab}</h2>
                    <p>SYSTEM MODULE NOT YET AVAILABLE</p>
                </div>
            `;
        }
    }

    renderRadio() {
        this.content.innerHTML = `
            <section class="pipboy-radio">

                <div class="pipboy-section-title">
                    <span>RADIO SYSTEM</span>
                    <span>FM // 000.0</span>
                </div>

                <div class="pipboy-radio-display">
                    <div class="pipboy-radio-indicator"></div>

                    <h2>WASTELAND RADIO</h2>

                    <p class="pipboy-radio-status">
                        ${this.radioEnabled ? 'RADIO ONLINE' : 'RADIO OFFLINE'}
                    </p>

                    <p class="pipboy-radio-track">
                        ${this.radioEnabled ? 'NOW PLAYING: WASTELAND RADIO' : 'NO SIGNAL'}
                    </p>
                </div>

                <button class="pipboy-radio-toggle" type="button">
                    ${this.radioEnabled ? 'TURN RADIO OFF' : 'TURN RADIO ON'}
                </button>

            </section>
        `;

        this.radioButton = this.content.querySelector(
            '.pipboy-radio-toggle'
        );

        this.radioIndicator = this.content.querySelector(
            '.pipboy-radio-indicator'
        );

        if (this.radioEnabled) {
            this.radioIndicator.classList.add('active');
        }

        this.radioButton.addEventListener('click', () => {
            this.toggleRadio();
        });
    }

    toggleRadio() {
        if (this.radioEnabled) {
            this.stopRadio();
        } else {
            this.startRadio();
        }
    }

    startRadio() {
        this.radioEnabled = true;

        audioManager.play(this.radioTrack, 'music', {
            loop: true,
            restart: false
        });

        this.renderRadio();
    }

    stopRadio() {
        this.radioEnabled = false;

        audioManager.stop(this.radioTrack, 'music');

        this.renderRadio();
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        this.isOpen = true;
        this.isVisible = true;
        this.element.style.display = 'flex';
    }

    close() {
        this.isOpen = false;
        this.isVisible = false;
        this.element.style.display = 'none';
    }

    destroy() {
        this.element.remove();
    }
}
