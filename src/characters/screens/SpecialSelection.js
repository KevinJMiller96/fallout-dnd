
import { SpecialAllocator } from '../creation/SpecialCalculator.js';
import '../../styles/special-selection.css';

const DESCRIPTIONS = {
    strength: '[Strength Description]',
    perception: '[Perception Description]',
    endurance: '[Endurance Description]',
    charisma: '[Charisma Description]',
    intelligence: '[Intelligence Description]',
    agility: '[Agility Description]',
    luck: '[Luck Description]'
};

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

    render() {
        const state = this.allocator.getState();

        this.element.innerHTML = `
            <div class="special-header">
                <div class="special-eyebrow">
                    ROBCO INDUSTRIES // CHARACTER CONFIGURATION
                </div>

                <h1>YOU'RE <span>S.P.E.C.I.A.L.</span></h1>

                <p>DISTRIBUTE YOUR ATTRIBUTE POINTS</p>
            </div>

            <div class="special-main">

                <div class="special-acronym" aria-hidden="true">
                    ${['S', 'P', 'E', 'C', 'I', 'A', 'L']
                        .map(letter => `
                            <div class="special-acronym-letter">
                                ${letter}
                            </div>
                        `).join('')}
                </div>

                <div class="special-stat-list">
                    ${state.stats.map(stat => `
                        <div
                            class="special-stat-row ${
                                stat.key === this.selectedStat ? 'selected' : ''
                            }"
                            data-stat-row="${stat.key}"
                            data-stat="${stat.key}"
                            tabindex="0"
                            role="group"
                            aria-label="${stat.name}: ${stat.value}">

                            <div class="special-stat-name">
                                ${stat.name}
                            </div>

                            <div class="special-stat-controls">

                                <button
                                    class="special-triangle special-decrease"
                                    type="button"
                                    data-action="decrease"
                                    data-stat="${stat.key}"
                                    aria-label="Decrease ${stat.name}"
                                    ${!this.allocator.canDecrease(stat.key) ? 'disabled' : ''}>
                                    <span>−</span>
                                </button>

                                <div class="special-stat-value">
                                    ${String(stat.value).padStart(2, '0')}
                                </div>

                                <button
                                    class="special-triangle special-increase"
                                    type="button"
                                    data-action="increase"
                                    data-stat="${stat.key}"
                                    aria-label="Increase ${stat.name}"
                                    ${!this.allocator.canIncrease(stat.key) ? 'disabled' : ''}>
                                    <span>+</span>
                                </button>

                            </div>

                            ${stat.bonus > 0 ? `
                                <div class="special-origin-bonus">
                                    +${stat.bonus} ORIGIN BONUS
                                </div>
                            ` : ''}

                        </div>
                    `).join('')}
                </div>

            </div>

            <div class="special-description-panel">
                <div class="special-description-label">
                    ATTRIBUTE INFORMATION
                </div>

                <div class="special-description-text">
                    ${DESCRIPTIONS[this.selectedStat]}
                </div>
            </div>

            <div class="special-footer">

                <button
                    class="special-back"
                    type="button"
                    data-action="back">
                    ◀ BACK
                </button>

                <div class="special-points">
                    <span>AVAILABLE ATTRIBUTE POINTS</span>
                    <strong class="special-points-value">
                        ${state.pointsRemaining}
                    </strong>
                </div>

                <button
                    class="special-continue"
                    type="button"
                    data-action="continue"
                    ${!state.isComplete ? 'disabled' : ''}>
                    CONTINUE <span>▶</span>
                </button>

            </div>
        `;

        this.updateDescription();
    }

    bindEvents() {
        this.handleClick = (event) => {
            const button = event.target.closest('button[data-action]');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            const action = button.dataset.action;
            const stat = button.dataset.stat;

            if (action === 'increase') {
                this.allocator.increase(stat);
                this.selectedStat = stat;
                this.render();
                return;
            }

            if (action === 'decrease') {
                this.allocator.decrease(stat);
                this.selectedStat = stat;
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
            const row = event.target.closest('[data-stat-row]');

            if (!row || !this.element.contains(row)) return;

            if (
                event.relatedTarget &&
                row.contains(event.relatedTarget)
            ) return;

            this.selectedStat = row.dataset.stat;
            this.updateDescription();
            this.updateSelectedRow();
        };

        this.handleFocus = (event) => {
            const row = event.target.closest('[data-stat-row]');

            if (!row || !this.element.contains(row)) return;

            this.selectedStat = row.dataset.stat;
            this.updateDescription();
            this.updateSelectedRow();
        };

        this.element.addEventListener('click', this.handleClick);
        this.element.addEventListener('pointerover', this.handleHover);
        this.element.addEventListener('focusin', this.handleFocus);
    }

    updateDescription() {
        const description = this.element.querySelector(
            '.special-description-text'
        );

        if (!description) return;

        description.textContent =
            DESCRIPTIONS[this.selectedStat] ?? '';
    }

    updateSelectedRow() {
        this.element.querySelectorAll('.special-stat-row')
            .forEach(row => {
                row.classList.toggle(
                    'selected',
                    row.dataset.stat === this.selectedStat
                );
            });
    }

    destroy() {
        this.element.removeEventListener('click', this.handleClick);
        this.element.removeEventListener('pointerover', this.handleHover);
        this.element.removeEventListener('focusin', this.handleFocus);
        this.element.remove();
    }
}
