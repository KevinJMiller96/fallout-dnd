import { settingsManager } from '../settings/SettingsManager.js';
import { audioManager } from '../settings/AudioManager.js';

export class Credits {
    constructor(container, options = {}) {
        this.container = container;
        this.onBack = options.onBack ?? (() => {});

        const crtEffects = settingsManager.get('display.crtEffects');
        const animations = settingsManager.get('display.animations');

        this.element = document.createElement('div');
        this.element.className = 'credits-screen';

        if (!crtEffects) {
            this.element.classList.add('no-crt');
        }

        if (!animations) {
            this.element.classList.add('no-animations');
        }

        this.element.tabIndex = -1;

        this.handleKeyDown = this.handleKeyDown.bind(this);

        this.render();
        this.container.appendChild(this.element);

        window.addEventListener('keydown', this.handleKeyDown);
    }

    render() {
        this.element.innerHTML = `
            <div class="credits-scanlines"></div>
            <div class="credits-vignette"></div>

            <main class="credits-content">
                <div class="credits-scroll">

                    <section class="credits-opening">

                        <div class="credits-title-frame">
                            <h1>FALLOUT 25</h1>
                        </div>

                        <p class="credits-subtitle">
                            A WASTELAND TABLETOP EXPERIENCE
                        </p>

                        <div class="credits-divider"></div>

                        <p class="credits-overline">
                            VAULT-TEC PERSONNEL DATABASE
                        </p>

                        <h2>PROJECT DEVELOPMENT TEAM</h2>
                        <h3>KJM PRODUCTIONS</h3>

                    </section>

                    <section class="credits-section">
                        <p class="credits-category">PROJECT LEAD</p>
                        <h2>KEVIN</h2>
                        <p>Game Concept & Direction</p>
                        <p>Application Development</p>
                        <p>Systems Architecture</p>
                    </section>

                    <section class="credits-section">
                        <p class="credits-category">DEVELOPMENT</p>
                        <h2>THE SYSTEMS TEAM</h2>
                        <p>Virtual Tabletop Development</p>
                        <p>Campaign Management</p>
                        <p>Dice & Gameplay Systems</p>
                        <p>Character Management</p>
                        <p>Multiplayer Infrastructure</p>
                    </section>

                    <section class="credits-section">
                        <p class="credits-category">WORLD & DESIGN</p>
                        <h2>THE WASTELAND</h2>
                        <p>World Building</p>
                        <p>Map & Environment Design</p>
                        <p>Interface Design</p>
                        <p>Visual Effects</p>
                    </section>

                    <section class="credits-section">
                        <p class="credits-category">SPECIAL THANKS</p>
                        <h2>THE SURVIVORS</h2>
                        <p>Our Game Masters</p>
                        <p>Our Players & Playtesters</p>
                        <p>The Tabletop RPG Community</p>
                        <p>Everyone who helped bring this world to life.</p>
                    </section>

                    <section class="credits-section credits-final">
                        <div class="credits-divider"></div>

                        <h2>THANK YOU FOR VISITING</h2>
                        <h1>THE WASTELAND</h1>

                        <p>PLEASE REMEMBER...</p>
                        <h2>WAR NEVER CHANGES.</h2>

                        <div class="credits-divider"></div>

                        <p class="credits-small">
                            FALLOUT 25 // KJM PRODUCTIONS
                        </p>

                        <p class="credits-small">
                            UNOFFICIAL FAN-MADE PROJECT
                        </p>
                    </section>

                </div>
            </main>

            <footer class="credits-footer">
                <span>[ ESC = BACK ]</span>
            </footer>
        `;
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') {
            audioManager.play('/audio/pipboy-up.wav', 'sfx');
            event.preventDefault();
            this.back();
        }
    }

    back() {
        this.destroy();
        this.onBack();        
    }

    destroy() {
        window.removeEventListener('keydown', this.handleKeyDown);
        this.element.remove();
    }
}
