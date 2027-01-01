
import { SkillCalculator } from '../creation/SkillCalculator.js';
import { skills, skillOrder } from '../data/skills.js';
import { audioManager } from '../../settings/AudioManager.js';

import '../../styles/skill-selection.css';

export class SkillSelection {
    constructor(options = {}) {
        this.origin = options.origin ?? null;
        this.special = options.special ?? {};
        this.perks = options.perks ?? [];

        this.onNext = options.onNext ?? (() => {});
        this.onBack = options.onBack ?? (() => {});

        this.calculator = new SkillCalculator({
            origin: this.origin,
            special: this.special,
            perks: this.perks,
            survivorExtraTag: options.survivorExtraTag ?? false
        });

        this.selectedSkill = 'Athletics';

        this.element = document.createElement('div');
        this.element.className = 'skill-selection';

        this.render();
        this.bindEvents();
    }

    playHoverSound() {
        audioManager.play('/audio/pipboy-up.wav', 'sfx');
    }

    playClickSound() {
        audioManager.play('/audio/pipboy-confirm.wav', 'sfx');
    }

    render() {
        const state = this.calculator.getState();

        this.element.innerHTML = `
            <header class="skill-header">
                <div class="skill-eyebrow">
                    ROBCO INDUSTRIES // CHARACTER CONFIGURATION
                </div>

                <h1>TAG AND BUY SKILL RANKS</h1>

                <p>
                    You score a critical success for any roll at or below
                    the value of the skill.
                </p>
            </header>

            <section class="skill-resource-bar">

                <div class="skill-resource">
                    <span>AVAILABLE TAGS</span>
                    <strong>${state.tagsRemaining}</strong>
                    <small>OF ${state.maxTags}</small>
                </div>

                <div class="skill-resource">
                    <span>AVAILABLE SKILL POINTS</span>
                    <strong>${state.remainingSkillPoints}</strong>
                    <small>OF ${state.totalSkillPoints}</small>
                </div>

                <div class="skill-resource">
                    <span>INTELLIGENCE</span>
                    <strong>${state.intelligence}</strong>
                </div>

            </section>

            <main class="skill-main">

                <section class="skill-list-container">
                    <div class="skill-section-heading">
                        SKILLS
                    </div>

                    <div class="skill-list">
                        ${state.skills.map(skill => `
                            <div
                                class="skill-row ${skill.tagged ? 'tagged' : ''}"
                                data-skill-row="${skill.name}"
                            >
                                <button
                                    type="button"
                                    class="skill-name-button"
                                    data-action="toggle-tag"
                                    data-skill="${skill.name}"
                                    aria-label="${skill.tagged ? 'Remove tag from' : 'Tag'} ${skill.name}"
                                >
                                    <span class="skill-tag-indicator" aria-hidden="true"></span>
                                    <span class="skill-name">${skill.name}</span>
                                </button>

                                <div class="skill-rank-controls">

                                    <button
                                        type="button"
                                        class="skill-rank-arrow"
                                        data-action="decrease"
                                        data-skill="${skill.name}"
                                        aria-label="Decrease ${skill.name} rank"
                                        ${!this.calculator.canDecrease(skill.name) ? 'disabled' : ''}
                                    >
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M19 4 H10 L2 12 L10 20 H19 L11 12 Z"
                                                fill="currentColor"/>
                                        </svg>
                                    </button>

                                    <span class="skill-rank-value">
                                        ${skill.rank}
                                    </span>

                                    <button
                                        type="button"
                                        class="skill-rank-arrow"
                                        data-action="increase"
                                        data-skill="${skill.name}"
                                        aria-label="Increase ${skill.name} rank"
                                        ${!this.calculator.canIncrease(skill.name) ? 'disabled' : ''}
                                    >
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M5 4 H14 L22 12 L14 20 H5 L13 12 Z"
                                                fill="currentColor"/>
                                        </svg>
                                    </button>

                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="skill-list-note">
                        SELECT A SKILL TO TOGGLE ITS TAG
                    </div>
                </section>

                <section class="skill-information-panel">
                    <div class="skill-section-heading">
                        SKILL INFORMATION
                    </div>

                    <div class="skill-information-content">
                        <div class="skill-image-frame">
                            <img
                                class="skill-information-image"
                                src="${skills[this.selectedSkill].image}"
                                alt="${this.selectedSkill}"
                            >

                            <div
                                class="skill-image-tint"
                                style="--skill-image: url('${skills[this.selectedSkill].image}')"
                                aria-hidden="true"
                            ></div>
                        </div>

                        <div class="skill-information-details">
                            <h2 class="skill-information-name">
                                ${this.selectedSkill}
                            </h2>

                            <p class="skill-information-description">
                                ${skills[this.selectedSkill].description}
                            </p>

                            <div class="skill-information-stats">
                                <div>
                                    <span>CURRENT RANK</span>
                                    <strong class="skill-info-rank">
                                        ${this.calculator.skills[this.selectedSkill].rank}
                                    </strong>
                                </div>

                                <div>
                                    <span>TAG STATUS</span>
                                    <strong class="skill-info-tag">
                                        ${this.calculator.skills[this.selectedSkill].tagged ? 'TAGGED' : 'UNTAGGED'}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

            </main>

            <section class="skill-allocation-status">
                <div>
                    <span>TAGGED SKILLS</span>
                    <strong>${state.tagsUsed} / ${state.maxTags}</strong>
                </div>

                <div>
                    <span>POINTS SPENT</span>
                    <strong>${state.spentSkillPoints} / ${state.totalSkillPoints}</strong>
                </div>

                <div class="skill-completion-status ${state.isComplete ? 'complete' : ''}">
                    ${state.isComplete ? 'ALLOCATION COMPLETE' : 'ALLOCATION INCOMPLETE'}
                </div>
            </section>

            <footer class="skill-footer">
                <button
                    type="button"
                    class="skill-back"
                    data-action="back"
                >
                    ◀ BACK
                </button>

                <button
                    type="button"
                    class="skill-continue"
                    data-action="continue"
                    ${!state.isComplete ? 'disabled' : ''}
                >
                    CONTINUE ▶
                </button>
            </footer>
        `;
    }

    selectSkill(skillName) {
        if (!skills[skillName]) return;

        this.selectedSkill = skillName;
        this.updateInformation();
    }

    updateInformation() {
        const skill = skills[this.selectedSkill];
        const skillState = this.calculator.skills[this.selectedSkill];

        const image = this.element.querySelector('.skill-information-image');
        const tint = this.element.querySelector('.skill-image-tint');
        const name = this.element.querySelector('.skill-information-name');
        const description = this.element.querySelector('.skill-information-description');
        const rank = this.element.querySelector('.skill-info-rank');
        const tag = this.element.querySelector('.skill-info-tag');

        if (image) {
            image.src = skill.image;
            image.alt = skill.name;
            image.style.display = '';
        }

        if (tint) {
            tint.style.setProperty(
                '--skill-image',
                `url('${skill.image}')`
            );
        }

        if (name) name.textContent = skill.name;
        if (description) description.textContent = skill.description;
        if (rank) rank.textContent = skillState.rank;
        if (tag) tag.textContent = skillState.tagged ? 'TAGGED' : 'UNTAGGED';
    }

    refresh() {
        const skillList = this.element.querySelector('.skill-list');
        const scrollPosition = skillList?.scrollTop ?? 0;

        this.render();

        const updatedSkillList = this.element.querySelector('.skill-list');

        if (updatedSkillList) {
            updatedSkillList.scrollTop = scrollPosition;
        }
    }

    bindEvents() {
        this.handleClick = event => {
            const button = event.target.closest('button[data-action]');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            const action = button.dataset.action;
            const skill = button.dataset.skill;

            if (action === 'back') {
                this.playClickSound();
                this.onBack();
                return;
            }

            if (action === 'continue') {
                const state = this.calculator.getState();

                if (!state.isComplete) return;

                this.playClickSound();

                this.onNext({
                    ...this.calculator.getCharacterSkills(),
                    origin: this.origin,
                    special: this.special,
                    perks: this.perks
                });

                return;
            }

            if (!skill || !skills[skill]) return;

            this.playClickSound();
            this.selectedSkill = skill;

            if (action === 'toggle-tag') {
                const changed = this.calculator.toggleTag(skill);

                if (!changed) {
                    this.updateInformation();
                    return;
                }
            }

            if (action === 'increase') {
                this.calculator.increaseSkill(skill);
            }

            if (action === 'decrease') {
                this.calculator.decreaseSkill(skill);
            }

            this.refresh();
        };

        this.handleHover = event => {
            const row = event.target.closest('[data-skill-row]');

            if (!row || !this.element.contains(row)) return;

            if (
                event.relatedTarget &&
                row.contains(event.relatedTarget)
            ) {
                return;
            }

            const skill = row.dataset.skillRow;

            if (skill && skill !== this.selectedSkill) {
                this.playHoverSound();
                this.selectSkill(skill);
            }
        };

        this.element.addEventListener('click', this.handleClick);
        this.element.addEventListener('pointerover', this.handleHover);
    }

    getCharacterData() {
        return this.calculator.getCharacterSkills();
    }

    destroy() {
        this.element.removeEventListener('click', this.handleClick);
        this.element.removeEventListener('pointerover', this.handleHover);
        this.element.remove();
    }
}
