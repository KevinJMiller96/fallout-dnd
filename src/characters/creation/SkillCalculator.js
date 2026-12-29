
const SKILLS = [
    'Athletics',
    'Barter',
    'Big Guns',
    'Energy Weapons',
    'Explosives',
    'Lockpick',
    'Medicine',
    'Melee Weapons',
    'Pilot',
    'Repair',
    'Science',
    'Small Guns',
    'Sneak',
    'Speech',
    'Survival',
    'Throwing',
    'Unarmed'
];

const BROTHERHOOD_TAG_OPTIONS = [
    'Energy Weapons',
    'Science',
    'Repair'
];

export class SkillCalculator {
    constructor(options = {}) {
        this.origin = options.origin ?? null;
        this.special = options.special ?? {};
        this.perks = options.perks ?? [];

        // Three standard tags.
        this.baseTagCount = 3;

        // Additional tags from origin and character choices.
        this.bonusTagCount = this.getBonusTagCount();

        // Total available tags.
        this.maxTags = this.baseTagCount + this.bonusTagCount;

        // Intelligence determines the starting skill point pool.
        this.baseSkillPoints = 9 + this.getIntelligence();

        // Educated provides one additional skill point.
        this.bonusSkillPoints = this.hasPerk('Educated') ? 1 : 0;

        this.totalSkillPoints =
            this.baseSkillPoints + this.bonusSkillPoints;

        this.remainingSkillPoints = this.totalSkillPoints;

        this.taggedSkills = [];

        this.skills = {};

        SKILLS.forEach(skill => {
            this.skills[skill] = {
                name: skill,
                rank: 0,
                tagged: false,
                startingRank: 0
            };
        });
    }

    getIntelligence() {
        const intelligence =
            this.special.intelligence ??
            this.special.Intelligence ??
            5;

        return Number(intelligence);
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

    getOriginName() {
        if (!this.origin) return '';

        return String(
            this.origin.id ??
            this.origin.name ??
            this.origin
        ).toLowerCase();
    }

    getBonusTagCount() {
        let count = 0;

        const origin = this.getOriginName();

        if (
            origin.includes('brotherhood') ||
            origin.includes('vault')
        ) {
            count += 1;
        }

        // Survivor's additional tag is a selectable option.
        if (this.options?.survivorExtraTag) {
            count += 1;
        }

        return count;
    }

    isBrotherhood() {
        return this.getOriginName().includes('brotherhood');
    }

    isSkillValidForTag(skillName) {
        if (!SKILLS.includes(skillName)) return false;

        if (
            this.isBrotherhood() &&
            !this.taggedSkills.includes(skillName) &&
            this.taggedSkills.length === this.maxTags - this.bonusTagCount
        ) {
            return BROTHERHOOD_TAG_OPTIONS.includes(skillName);
        }

        return true;
    }

    canTag(skillName) {
        if (!SKILLS.includes(skillName)) return false;

        if (this.taggedSkills.includes(skillName)) return false;

        if (this.taggedSkills.length >= this.maxTags) return false;

        // Brotherhood's additional tag is restricted.
        if (this.isBrotherhood()) {
            const standardTagsUsed = this.taggedSkills.filter(skill =>
                !BROTHERHOOD_TAG_OPTIONS.includes(skill)
            ).length;

            const restrictedTagsUsed = this.taggedSkills.filter(skill =>
                BROTHERHOOD_TAG_OPTIONS.includes(skill)
            ).length;

            if (
                this.taggedSkills.length >= this.baseTagCount &&
                restrictedTagsUsed === 0 &&
                !BROTHERHOOD_TAG_OPTIONS.includes(skillName)
            ) {
                return false;
            }

            if (
                standardTagsUsed >= this.baseTagCount &&
                !BROTHERHOOD_TAG_OPTIONS.includes(skillName)
            ) {
                return false;
            }
        }

        return true;
    }

    tagSkill(skillName) {
        if (!this.canTag(skillName)) return false;

        this.taggedSkills.push(skillName);

        this.skills[skillName].tagged = true;
        this.skills[skillName].startingRank = 2;
        this.skills[skillName].rank = 2;

        return true;
    }

    untagSkill(skillName) {
        if (!this.taggedSkills.includes(skillName)) return false;

        const skill = this.skills[skillName];

        // Return any points spent above the starting rank.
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
        if (skill.rank <= skill.startingRank) return false;

        return true;
    }

    decreaseSkill(skillName) {
        if (!this.canDecrease(skillName)) return false;

        this.skills[skillName].rank -= 1;
        this.remainingSkillPoints += 1;

        return true;
    }

    getState() {
        return {
            skills: SKILLS.map(name => ({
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

            isComplete: this.isComplete(),

            isBrotherhood: this.isBrotherhood()
        };
    }

    isComplete() {
        return (
            this.taggedSkills.length === this.maxTags &&
            this.remainingSkillPoints === 0
        );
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
        return [...SKILLS];
    }
}
