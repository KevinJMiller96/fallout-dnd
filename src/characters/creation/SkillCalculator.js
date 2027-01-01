
import { skillOrder } from '../data/skills.js';

const BROTHERHOOD_BONUS_SKILLS = [
    'Energy Weapons',
    'Science',
    'Repair'
];

export class SkillCalculator {
    constructor(options = {}) {
        this.options = options;

        this.origin = options.origin ?? null;
        this.special = options.special ?? {};
        this.perks = options.perks ?? [];

        this.baseTagCount = 3;
        this.bonusTagCount = this.getBonusTagCount();
        this.maxTags = this.baseTagCount + this.bonusTagCount;

        this.totalSkillPoints =
            9 + this.getIntelligence() +
            (this.hasPerk('Educated') ? 1 : 0);

        this.remainingSkillPoints = this.totalSkillPoints;
        this.taggedSkills = [];

        this.skills = {};

        skillOrder.forEach(name => {
            this.skills[name] = {
                name,
                rank: 0,
                tagged: false,
                startingRank: 0
            };
        });
    }

    getOriginName() {
        if (!this.origin) return '';

        return String(
            this.origin.id ??
            this.origin.name ??
            this.origin
        ).toLowerCase().replaceAll('_', '-').replaceAll(' ', '-');
    }

    isBrotherhood() {
        return this.getOriginName().includes('brotherhood');
    }

    isVaultDweller() {
        return this.getOriginName().includes('vault');
    }

    isSurvivor() {
        return this.getOriginName().includes('survivor');
    }

    getBonusTagCount() {
        if (this.isBrotherhood() || this.isVaultDweller()) {
            return 1;
        }

        if (
            this.isSurvivor() &&
            this.options.survivorExtraTag === true
        ) {
            return 1;
        }

        return 0;
    }

    getIntelligence() {
        // Supports both a simple SPECIAL object and the
        // stats array returned by SpecialAllocator.
        const stats = this.special.stats;

        if (Array.isArray(stats)) {
            const intelligence = stats.find(
                stat => stat.key?.toLowerCase() === 'intelligence'
            );

            if (intelligence) return Number(intelligence.value);
        }

        return Number(
            this.special.intelligence ??
            this.special.Intelligence ??
            5
        );
    }

    hasPerk(perkName) {
        return this.perks.some(perk => {
            const name = typeof perk === 'string'
                ? perk
                : perk?.name ?? perk?.id;

            return String(name).toLowerCase() ===
                perkName.toLowerCase();
        });
    }

    canTag(skillName) {
        if (!this.skills[skillName]) return false;
        if (this.skills[skillName].tagged) return false;
        if (this.taggedSkills.length >= this.maxTags) return false;

        // Brotherhood's fourth tag must be one of its
        // three restricted skills.
        if (
            this.isBrotherhood() &&
            this.taggedSkills.length >= this.baseTagCount
        ) {
            return BROTHERHOOD_BONUS_SKILLS.includes(skillName);
        }

        return true;
    }

    tagSkill(skillName) {
        if (!this.canTag(skillName)) return false;

        const skill = this.skills[skillName];

        this.taggedSkills.push(skillName);

        skill.tagged = true;
        skill.startingRank = 2;
        skill.rank = 2;

        return true;
    }

    untagSkill(skillName) {
        const skill = this.skills[skillName];

        if (!skill || !skill.tagged) return false;

        // Refund points spent above the tagged starting rank.
        const pointsSpent = skill.rank - skill.startingRank;

        this.remainingSkillPoints += pointsSpent;

        this.taggedSkills = this.taggedSkills.filter(
            name => name !== skillName
        );

        skill.tagged = false;
        skill.startingRank = 0;
        skill.rank = 0;

        return true;
    }

    toggleTag(skillName) {
        if (this.skills[skillName]?.tagged) {
            return this.untagSkill(skillName);
        }

        return this.tagSkill(skillName);
    }

    canIncrease(skillName) {
        const skill = this.skills[skillName];

        if (!skill) return false;
        if (skill.rank >= 6) return false;
        if (this.remainingSkillPoints <= 0) return false;

        return true;
    }

    increaseSkill(skillName) {
        if (!this.canIncrease(skillName)) return false;

        this.skills[skillName].rank += 1;
        this.remainingSkillPoints -= 1;

        return true;
    }

    canDecrease(skillName) {
        const skill = this.skills[skillName];

        if (!skill) return false;

        return skill.rank > skill.startingRank;
    }

    decreaseSkill(skillName) {
        if (!this.canDecrease(skillName)) return false;

        this.skills[skillName].rank -= 1;
        this.remainingSkillPoints += 1;

        return true;
    }

    isComplete() {
        return (
            this.taggedSkills.length === this.maxTags &&
            this.remainingSkillPoints === 0
        );
    }

    getState() {
        return {
            skills: skillOrder.map(name => ({
                ...this.skills[name]
            })),

            taggedSkills: [...this.taggedSkills],

            tagsUsed: this.taggedSkills.length,
            tagsRemaining: this.maxTags - this.taggedSkills.length,
            maxTags: this.maxTags,

            totalSkillPoints: this.totalSkillPoints,
            remainingSkillPoints: this.remainingSkillPoints,
            spentSkillPoints:
                this.totalSkillPoints - this.remainingSkillPoints,

            intelligence: this.getIntelligence(),

            isBrotherhood: this.isBrotherhood(),
            isComplete: this.isComplete()
        };
    }

    getCharacterSkills() {
        return {
            skills: Object.fromEntries(
                Object.entries(this.skills).map(([name, skill]) => [
                    name,
                    skill.rank
                ])
            ),

            taggedSkills: [...this.taggedSkills],

            skillPointsSpent:
                this.totalSkillPoints - this.remainingSkillPoints
        };
    }

    static getSkillList() {
        return [...skillOrder];
    }
}
