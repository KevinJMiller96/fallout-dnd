
import { SkillCalculator } from '../creation/SkillCalculator.js';
import '../../styles/skill-selection.css';

const SKILL_DESCRIPTIONS = {
    'Athletics': 'Physical conditioning, climbing, swimming, and other feats of physical exertion.',
    'Barter': 'Negotiating prices, trading goods, and getting the best deal.',
    'Big Guns': 'Using heavy firearms and other large-scale ranged weapons.',
    'Energy Weapons': 'Operating energy-based weapons such as laser and plasma firearms.',
    'Explosives': 'Using, crafting, and disarming explosives.',
    'Lockpick': 'Opening locked doors, containers, and other secured mechanisms.',
    'Medicine': 'Treating injuries, healing wounds, and providing medical care.',
    'Melee Weapons': 'Fighting with handheld weapons such as knives, clubs, and swords.',
    'Pilot': 'Operating vehicles and other forms of transportation.',
    'Repair': 'Fixing machinery, weapons, equipment, and mechanical systems.',
    'Science': 'Understanding scientific principles, computers, and advanced technology.',
    'Small Guns': 'Using conventional firearms such as pistols, rifles, and shotguns.',
    'Sneak': 'Moving quietly, avoiding detection, and remaining hidden.',
    'Speech': 'Persuading, deceiving, intimidating, and communicating with others.',
    'Survival': 'Finding food and water, navigating the wasteland, and surviving outdoors.',
    'Throwing': 'Throwing weapons and objects accurately.',
    'Unarmed': 'Fighting without weapons using fists, feet, and other unarmed techniques.'
};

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

    render() {
        const state = this.calculator.getState();

        this.element.innerHTML = `
            <div class="skill-header">
                <div class="skill-eyebrow">
                    ROBCO INDUSTRIES // CHARACTER CONFIGURATION
                </div>

                <h1>SKILL <span>ALLOCATION</span></h1>

                <p>
                    SELECT YOUR TAGGED SKILLS AND DISTRIBUTE YOUR SKILL POINTS
                </p>
            </div>

            <div class="skill-resource-bar">

                <div class="skill-resource">
                    <span>AVAILABLE TAGS</span>
                    <strong>${state.tagsRemaining}</strong>
                    <small>OF ${state.maxTags}</small>
                </div>

                <div class="skill-resource-divider"></div>

                <div class="skill-resource">
                    <span>SKILL POINTS</span>
                    <strong>${state.remainingSkillPoints}</strong>
                    <small>OF ${state.totalSkillPoints}</small>
                </div>

                <div class="skill-resource-divider"></div>

                <div class="skill-resource">
                    <span>INTELLIGENCE</span>
                    <strong>${state.intelligence}</strong>
                    <small>SKILL POINT BONUS</small>
                </div>

            </div>

            <div class="skill-main">

                <div class="skill-list-container">

                    <div class="skill-list-heading">
                        <span>AVAILABLE SKILLS</span>
                        <span>TAG / RANK</span>
                    </div>

                    <div class="skill-list">

                        ${state.skills.map(skill => `
                            <div
                                class="skill-row ${
                                    skill.tagged ? 'tagged' : ''
                                } ${
                                    skill.name === this.selectedSkill
                                        ? 'selected'
                                        : ''
                                }"
                                data-skill-row="${skill.name}"
                            >

                                <button
                                    class="skill-name-button"
                                    type="button"
                                    data-action="select"
                                    data-skill="${skill.name}"
                                    aria-label="View ${skill.name} information"
                                >
                                    <span class="skill-tag-indicator">
                                        ${skill.tagged ? '◆' : '◇'}
                                    </span>

                                    <span class="skill-name">
                                        ${skill.name}
                                    </span>

                                    ${
                                        skill.tagged
                                            ? '<span class="skill-tag-label">TAGGED</span>'
                                            : ''
                                    }
                                </button>

                                <div class="skill-rank-controls">

                                    <button
                                        class="skill-triangle skill-decrease"
                                        type="button"
                                        data-action="decrease"
                                        data-skill="${skill.name}"
                                        aria-label="Decrease ${skill.name}"
                                        ${!this.calculator.canDecrease(skill.name) ? 'disabled' : ''}
                                    >
                                        <span>−</span>
                                    </button>

                                    <div class="skill-rank">
                                        ${skill.rank}
                                    </div>

                                    <button
                                        class="skill-triangle skill-increase"
                                        type="button"
                                        data-action="increase"
                                        data-skill="${skill.name}"
                                        aria-label="Increase ${skill.name}"
                                        ${!this.calculator.canIncrease(skill.name) ? 'disabled' : ''}
                                    >
                                        <span>+</span>
                                    </button>

                                </div>

                            </div>
                        `).join('')}

                    </div>
                </div>

                <div class="skill-information-panel">

                    <div class="skill-information-header">
                        SKILL INFORMATION
                    </div>

                    <div class="skill-information-content">

                        <div class="skill-information-name">
                            ${this.selectedSkill.toUpperCase()}
                        </div>

                        <div class="skill-information-description">
                            ${SKILL_DESCRIPTIONS[this.selectedSkill]}
                        </div>

                        <div class="skill-information-divider"></div>

                        <div class="skill-information-stats">

                            <div>
                                <span>CURRENT RANK</span>
                                <strong>
                                    ${this.calculator.skills[this.selectedSkill].rank}
                                </strong>
                            </div>

                            <div>
                                <span>TAG STATUS</span>
                                <strong>
                                    ${
                                        this.calculator.skills[this.selectedSkill].tagged
                                            ? 'TAGGED'
                                            : 'UNTAGGED'
                                    }
                                </strong>
                            </div>

                        </div>

                        <button
                            class="skill-tag-button"
                            type="button"
                            data-action="toggle-tag"
                            data-skill="${this.selectedSkill}"
                            ${!this.calculator.skills[this.selectedSkill].tagged &&
                                !this.calculator.canTag(this.selectedSkill)
                                ? 'disabled'
                                : ''}
                        >
                            ${
                                this.calculator.skills[this.selectedSkill].tagged
                                    ? 'REMOVE TAG'
                                    : 'TAG THIS SKILL'
                            }
                        </button>

                    </div>

                </div>

            </div>

            <div class="skill-allocation-status">
                <div>
                    <span>TAGGED SKILLS</span>
                    <strong>${state.tagsUsed} / ${state.maxTags}</strong>
                </div>

                <div>
                    <span>POINTS SPENT</span>
                    <strong>
                        ${state.spentSkillPoints} / ${state.totalSkillPoints}
                    </strong>
                </div>

                <div class="skill-completion-status ${
                    state.isComplete ? 'complete' : ''
                }">
                    ${
                        state.isComplete
                            ? 'ALLOCATION COMPLETE'
                            : 'ALLOCATION INCOMPLETE'
                    }
                </div>
            </div>

            <div class="skill-footer">

                <button
                    class="skill-back"
                    type="button"
                    data-action="back"
                >
                    ◀ BACK
                </button>

                <button
                    class="skill-continue"
                    type="button"
                    data-action="continue"
                    ${!state.isComplete ? 'disabled' : ''}
                >
                    CONTINUE <span>▶</span>
                </button>

            </div>
        `;
    }

    bindEvents() {
        this.handleClick = (event) => {
            const button = event.target.closest('button[data-action]');

            if (!button || !this.element.contains(button)) return;
            if (button.disabled) return;

            const action = button.dataset.action;
            const skill = button.dataset.skill;

            if (action === 'select') {
                this.selectedSkill = skill;
                this.render();
                return;
            }

            if (action === 'toggle-tag') {
                this.calculator.toggleTag(skill);
                this.selectedSkill = skill;
                this.render();
                return;
            }

            if (action === 'increase') {
                this.calculator.increaseSkill(skill);
                this.selectedSkill = skill;
                this.render();
                return;
            }

            if (action === 'decrease') {
                this.calculator.decreaseSkill(skill);
                this.selectedSkill = skill;
                this.render();
                return;
            }

            if (action === 'back') {
                this.onBack();
                return;
            }

            if (action === 'continue') {
                const state = this.calculator.getState();

                if (!state.isComplete) return;

                this.onNext({
                    ...this.calculator.getCharacterSkills(),
                    origin: this.origin,
                    special: this.special,
                    perks: this.perks
                });
            }
        };

        this.element.addEventListener('click', this.handleClick);
    }

    getCharacterData() {
        return this.calculator.getCharacterSkills();
    }

    destroy() {
        this.element.removeEventListener('click', this.handleClick);
        this.element.remove();
    }
}
