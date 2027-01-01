
import { SpecialAllocator } from '../creation/SpecialCalculator.js';
import { specialAttributes, specialOrder } from '../data/special.js';
import { audioManager } from '../../settings/AudioManager.js';

import '../../styles/special-selection.css';
import { attribute } from 'three/tsl';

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

    getStatState(key) {
        return this.allocator.getState().stats.find(
            stat => stat.key === key
        );
    }

    getMaximum(stat) {
        const origin = String(
            this.origin?.id ?? this.origin?.name ?? this.origin ?? ''
        ).toLowerCase().replaceAll('_', '-').replaceAll(' ', '-');

        const isSuperMutant = origin.includes('super-mutant');

        if (
            isSuperMutant &&
            (stat === 'strength' || stat === 'endurance')
        ) {
            return 12;
        }

        return 10;
    }

    canIncrease(stat) {
        const state = this.allocator.getState();
        const value = this.getStatState(stat)?.value ?? 0;

        return state.pointsRemaining > 0 &&
            value < this.getMaximum(stat);
    }

    canDecrease(stat) {
        const value = this.getStatState(stat)?.value ?? 0;
        return value > 0;
    }

    playHoverSound() {
        audioManager.play('/audio/pipboy-up.wav', 'sfx');
    }

    playClickSound() {
        audioManager.play('/audio/pipboy-confirm.wav', 'sfx');
    }

    render() {
        const state = this.allocator.getState();

        this.element.innerHTML = `
            <header class="special-header">
                <div class="special-eyebrow">
                    ROBCO INDUSTRIES // CHARACTER CONFIGURATION
                </div>

                <h1>YOU'RE S.P.E.C.I.A.L.</h1>

                <p>SET YOUR ATTRIBUTE VALUES</p>
            </header>

            <main class="special-main">

                <section class="special-list-panel">
                    <div class="special-section-heading">
                        S.P.E.C.I.A.L. ATTRIBUTES
                    </div>

                    <div class="special-stat-list">
                        ${specialOrder.map(key => {
                            const attribute = specialAttributes[key];
                            const stat = this.getStatState(key);

                            if (!attribute || !stat) return '';

                            return `
                                <div
                                    class="special-stat-row ${
                                        this.selectedStat === key ? 'selected' : ''
                                    }"
                                    data-stat-select="${key}"
                                    role="group"
                                    aria-label="${attribute.name}"
                                >
                                    <button
                                        type="button"
                                        class="special-stat-name"
                                        data-select-stat="${key}"
                                    >
                                        ${attribute.name}
                                    </button>

                                    <div class="special-stat-controls">

                                        <button
                                            type="button"
                                            class="special-arrow-button"
                                            data-stat="${key}"
                                            data-action="decrease"
                                            aria-label="Decrease ${attribute.name}"
                                            ${!this.canDecrease(key) ? 'disabled' : ''}
                                        >
                                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                                <path d="M19 4 H10 L2 12 L10 20 H19 L11 12 Z"
                                                    fill="currentColor"/>
                                            </svg>
                                        </button>

                                        <span class="special-stat-value">
                                            ${String(stat.value).padStart(2, '0')}
                                        </span>

                                        <button
                                            type="button"
                                            class="special-arrow-button"
                                            data-stat="${key}"
                                            data-action="increase"
                                            aria-label="Increase ${attribute.name}"
                                            ${!this.canIncrease(key) ? 'disabled' : ''}
                                        >
                                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                                <path d="M5 4 H14 L22 12 L14 20 H5 L13 12 Z"
                                                    fill="currentColor"/>
                                            </svg>
                                        </button>

                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>

                <section class="special-information-panel">
                    <div class="special-section-heading">
                        ATTRIBUTE INFORMATION
                    </div>

                    <div class="special-information-content">
                        <div class="special-image-frame">
                            <img
                                class="special-attribute-image"
                                src="${this.getSelectedAttribute().image}"
                                alt="${this.getSelectedAttribute().name}"
                            >
                        </div>

                        <div class="special-description">
                            <h2>${this.getSelectedAttribute().name}</h2>
                            <p>${this.getSelectedAttribute().description}</p>
                        </div>
                    </div>
                </section>

            </main>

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
        
        this.applyImageTheme();
    }

    selectStat(stat) {
        if (!specialAttributes[stat]) return;
        if (this.selectedStat === stat) return;

        this.selectedStat = stat;
        this.updateSelection();
    }

    applyImageTheme() {
    const image = this.element.querySelector('.special-attribute-image');
    if (!image) return;

    const rgb = getComputedStyle(document.documentElement)
        .getPropertyValue('--theme-primary-rgb')
        .split(',')
        .map(value => Number(value.trim()) / 255);

    if (rgb.length !== 3 || rgb.some(value => !Number.isFinite(value))) {
        return;
    }

    const [r, g, b] = rgb;

    image.style.filter = `
        url("data:image/svg+xml,
        <svg xmlns='http://www.w3.org/2000/svg'>
            <filter id='theme'>
                <feColorMatrix type='matrix'
                    values='
                        ${r} 0 0 0 0
                        0 ${g} 0 0 0
                        0 0 ${b} 0 0
                        0 0 0 1 0
                    '
                />
            </filter>
        </svg>#theme")
    `;
}

    updateSelection() {
        this.element.querySelectorAll('.special-stat-row').forEach(row => {
            const selected = row.dataset.statSelect === this.selectedStat;
            row.classList.toggle('selected', selected);
        });

        const attribute = this.getSelectedAttribute();
        const image = this.element.querySelector('.special-attribute-image');
        const heading = this.element.querySelector('.special-description h2');
        const description = this.element.querySelector('.special-description p');

        if (image) {
            image.src = attribute.image;
            image.alt = attribute.name;
        }

        this.applyImageTheme();

        if (heading) heading.textContent = attribute.name;
        if (description) description.textContent = attribute.description;
    }

    adjustStat(stat, action) {
        if (!specialAttributes[stat]) return;

        this.selectedStat = stat;

        if (action === 'increase' && this.canIncrease(stat)) {
            this.allocator.increase(stat);
        } else if (action === 'decrease' && this.canDecrease(stat)) {
            this.allocator.decrease(stat);
        } else {
            this.updateSelection();
            return;
        }

        this.render();
        this.updateSelection();
    }

    continueToNext() {
        const state = this.allocator.getState();

        if (!state.isComplete) return;

        this.playClickSound();

        this.onNext({
            origin: this.origin,
            special: state
        });
    }

    bindEvents() {
        this.handleClick = event => {
            const button = event.target.closest('button');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            const selectStat = button.dataset.selectStat;

            if (selectStat) {
                this.playClickSound();
                this.selectStat(selectStat);
                return;
            }

            const action = button.dataset.action;

            if (!action) return;

            this.playClickSound();

            if (action === 'increase' || action === 'decrease') {
                this.adjustStat(button.dataset.stat, action);
                return;
            }

            if (action === 'back') {
                this.onBack();
                return;
            }

            if (action === 'continue') {
                this.continueToNext();
            }
        };

        this.handleHover = event => {
            const row = event.target.closest('[data-stat-select]');

            if (!row || !this.element.contains(row)) return;

            if (
                event.relatedTarget &&
                row.contains(event.relatedTarget)
            ) {
                return;
            }

            const stat = row.dataset.statSelect;

            if (stat && stat !== this.selectedStat) {
                this.playHoverSound();
                this.selectStat(stat);
            }
        };

        this.handleKeydown = event => {
            if (!this.element.isConnected) return;

            if (
                event.target.matches('input, textarea, select') ||
                event.target.isContentEditable
            ) {
                return;
            }

            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.adjustStat(this.selectedStat, 'decrease');
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.adjustStat(this.selectedStat, 'increase');
            }

            if (event.key === 'Enter') {
                event.preventDefault();
                this.continueToNext();
            }
        };

        this.element.addEventListener('click', this.handleClick);
        this.element.addEventListener('pointerover', this.handleHover);
        document.addEventListener('keydown', this.handleKeydown);
    }

    destroy() {
        this.element.removeEventListener('click', this.handleClick);
        this.element.removeEventListener('pointerover', this.handleHover);
        document.removeEventListener('keydown', this.handleKeydown);
        this.element.remove();
    }
}
