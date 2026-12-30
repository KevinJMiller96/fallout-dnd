
import { SpecialAllocator } from '../creation/SpecialCalculator.js';
import { specialAttributes, specialOrder } from '../data/special.js';
import { audioManager } from '../../settings/AudioManager.js';

import '../../styles/special-selection.css';

export class SpecialSelection {
    constructor(options = {}) {
        this.origin = options.origin ?? null;
        this.onNext = options.onNext ?? (() => {});
        this.onBack = options.onBack ?? (() => {});

        this.allocator = new SpecialAllocator(this.origin);

        this.selectedStat = 'strength';

        this.element = document.createElement('div');
        this.element.className = 'special-selection';

        this.render();
        this.bindEvents();
    }

    getSelectedAttribute() {
        return specialAttributes[this.selectedStat];
    }

    selectStat(stat) {
        if (!specialAttributes[stat]) return;

        if (this.selectedStat === stat) return;

        this.selectedStat = stat;
        this.render();
    }

    playHoverSound() {
        audioManager.play('/audio/pipboy-up.wav', 'sfx');
    }

    playClickSound() {
        audioManager.play('/audio/pipboy-confirm.wav', 'sfx');
    }

    render() {
        const state = this.allocator.getState();
        const selected = this.getSelectedAttribute();

        this.element.innerHTML = `
            <header class="special-header">
                <div class="special-eyebrow">
                    ROBCO INDUSTRIES // CHARACTER CONFIGURATION
                </div>

                <h1>YOU'RE S.P.E.C.I.A.L.</h1>

                <p>DISTRIBUTE YOUR ATTRIBUTE POINTS</p>
            </header>

            <main class="special-main">

                <!-- LEFT: ATTRIBUTE LIST -->

                <section class="special-list-panel">
                    <div class="special-section-heading">
                        AVAILABLE ATTRIBUTES
                    </div>

                    <div class="special-stat-list">
                        ${specialOrder.map((key) => {
                            const attribute = specialAttributes[key];
                            const stat = state.stats.find(
                                item => item.key === key
                            );

                            if (!stat) return '';

                            return `
                                <button
                                    type="button"
                                    class="special-stat-row ${
                                        this.selectedStat === key ? 'selected' : ''
                                    }"
                                    data-stat-select="${key}"
                                    aria-pressed="${this.selectedStat === key}"
                                >
                                    <span class="special-stat-letter">
                                        ${attribute.abbreviation}
                                    </span>

                                    <span class="special-stat-name">
                                        ${attribute.name}
                                    </span>

                                    <span class="special-stat-row-value">
                                        ${String(stat.value).padStart(2, '0')}
                                    </span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </section>

                <!-- CENTER: VALUE CONTROLS -->

                <section class="special-value-panel">

                    <div class="special-section-heading">
                        ATTRIBUTE VALUE
                    </div>

                    <div class="special-selected-name">
                        ${selected.name}
                    </div>

                    <div class="special-value-controls">

                        <button
                            type="button"
                            class="special-arrow-button"
                            data-action="decrease"
                            aria-label="Decrease ${selected.name}"
                            ${!this.allocator.canDecrease?.(this.selectedStat) &&
                                !state.stats.find(s => s.key === this.selectedStat)?.value > 0
                                ? 'disabled'
                                : ''}
                        >
                            <svg viewBox="0 0 48 48" aria-hidden="true">
                                <path d="M40 5 H18 L1 24 L18 43 H40 L23 24 Z"
                                    fill="currentColor"/>
                            </svg>
                        </button>

                        <div class="special-value-number">
                            ${String(
                                state.stats.find(
                                    stat => stat.key === this.selectedStat
                                )?.value ?? 0
                            ).padStart(2, '0')}
                        </div>

                        <button
                            type="button"
                            class="special-arrow-button"
                            data-action="increase"
                            aria-label="Increase ${selected.name}"
                            ${!this.allocator.canIncrease?.(this.selectedStat) &&
                                state.pointsRemaining <= 0
                                ? 'disabled'
                                : ''}
                        >
                            <svg viewBox="0 0 48 48" aria-hidden="true">
                                <path d="M8 5 H30 L47 24 L30 43 H8 L25 24 Z"
                                    fill="currentColor"/>
                            </svg>
                        </button>

                    </div>

                    <div class="special-value-limits">
                        <span>MINIMUM: 0</span>
                        <span>
                            MAXIMUM:
                            ${this.getMaximum(this.selectedStat)}
                        </span>
                    </div>

                    ${(() => {
                        const stat = state.stats.find(
                            item => item.key === this.selectedStat
                        );

                        return stat?.bonus > 0
                            ? `<div class="special-origin-bonus">
                                +${stat.bonus} ORIGIN BONUS
                               </div>`
                            : '';
                    })()}

                </section>

                <!-- RIGHT: ATTRIBUTE INFORMATION -->

                <section class="special-information-panel">

                    <div class="special-section-heading">
                        ATTRIBUTE INFORMATION
                    </div>

                    <div class="special-image-frame">
                        <img
                            class="special-attribute-image"
                            src="${selected.image}"
                            alt="${selected.name}"
                            onerror="this.style.display='none'"
                        >
                    </div>

                    <div class="special-information-content">
                        <h2>${selected.name}</h2>

                        <p>${selected.description}</p>
                    </div>

                </section>

            </main>

            <!-- FOOTER -->

            <footer class="special-footer">

                <button
                    type="button"
                    class="special-back"
                    data-action="back"
                >
                    ◀ BACK
                </button>

                <div class="special-points">
                    <span>UNSPENT ATTRIBUTE POINTS</span>
                    <strong class="special-points-value">
                        ${state.pointsRemaining}
                    </strong>
                </div>

                <button
                    type="button"
                    class="special-continue"
                    data-action="continue"
                    ${!state.isComplete ? 'disabled' : ''}
                >
                    CONTINUE ▶
                </button>

            </footer>
        `;
    }

    getMaximum(stat) {
        const isSuperMutant = String(
            this.origin?.id ?? this.origin?.name ?? this.origin ?? ''
        ).toLowerCase().includes('super-mutant');

        if (
            isSuperMutant &&
            (stat === 'strength' || stat === 'endurance')
        ) {
            return 12;
        }

        return 10;
    }

    bindEvents() {
        this.handleClick = (event) => {
            const button = event.target.closest('button');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            const stat = button.dataset.statSelect;

            if (stat) {
                this.playClickSound();
                this.selectStat(stat);
                return;
            }

            const action = button.dataset.action;

            if (!action) return;

            this.playClickSound();

            if (action === 'increase') {
                this.allocator.increase(this.selectedStat);
                this.render();
                return;
            }

            if (action === 'decrease') {
                this.allocator.decrease(this.selectedStat);
                this.render();
                return;
            }

            if (action === 'back') {
                this.onBack();
                return;
            }

            if (action === 'continue') {
                const state = this.allocator.getState();

                if (!state.isComplete) return;

                this.onNext({
                    origin: this.origin,
                    special: state
                });
            }
        };

        this.handleHover = (event) => {
            const button = event.target.closest('button');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            if (
                event.relatedTarget &&
                button.contains(event.relatedTarget)
            ) {
                return;
            }

            this.playHoverSound();

            const stat = button.dataset.statSelect;

            if (stat) {
                this.selectStat(stat);
            }
        };

        this.element.addEventListener('click', this.handleClick);
        this.element.addEventListener('pointerover', this.handleHover);
    }

    destroy() {
        this.element.removeEventListener('click', this.handleClick);
        this.element.removeEventListener('pointerover', this.handleHover);
        this.element.remove();
    }
}
