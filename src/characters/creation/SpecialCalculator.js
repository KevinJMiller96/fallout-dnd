
const SPECIAL_STATS = [
    { key: 'strength', name: 'STRENGTH', letter: 'S' },
    { key: 'perception', name: 'PERCEPTION', letter: 'P' },
    { key: 'endurance', name: 'ENDURANCE', letter: 'E' },
    { key: 'charisma', name: 'CHARISMA', letter: 'C' },
    { key: 'intelligence', name: 'INTELLIGENCE', letter: 'I' },
    { key: 'agility', name: 'AGILITY', letter: 'A' },
    { key: 'luck', name: 'LUCK', letter: 'L' }
];

const BASE_VALUE = 5;
const TOTAL_POINTS = 5;
const MIN_VALUE = 0;
const NORMAL_MAX = 10;

export class SpecialAllocator {
    constructor(origin = null) {
        this.origin = origin;
        this.isSuperMutant = origin?.id === 'super-mutant';

        this.values = {};

        SPECIAL_STATS.forEach(stat => {
            this.values[stat.key] = BASE_VALUE;
        });
    }

    getBonus(stat) {
        if (this.isSuperMutant && stat === 'strength') {
            return 2;
        }

        return 0;
    }

    getValue(stat) {
        return this.values[stat] + this.getBonus(stat);
    }

    getMaximum(stat) {
        if (
            this.isSuperMutant &&
            (stat === 'strength' || stat === 'endurance')
        ) {
            return 12;
        }

        return NORMAL_MAX;
    }

    getPointsRemaining() {
        const pointsSpent = Object.values(this.values)
            .reduce((total, value) => total + value, 0);

        return (BASE_VALUE * SPECIAL_STATS.length)
            + TOTAL_POINTS
            - pointsSpent;
    }

    canIncrease(stat) {
        if (!(stat in this.values)) return false;

        return (
            this.getPointsRemaining() > 0 &&
            this.getValue(stat) < this.getMaximum(stat)
        );
    }

    canDecrease(stat) {
        if (!(stat in this.values)) return false;

        return this.values[stat] > MIN_VALUE;
    }

    increase(stat) {
        if (!this.canIncrease(stat)) return false;

        this.values[stat]++;
        return true;
    }

    decrease(stat) {
        if (!this.canDecrease(stat)) return false;

        this.values[stat]--;
        return true;
    }

    adjust(stat, amount) {
        if (amount === 1) return this.increase(stat);
        if (amount === -1) return this.decrease(stat);

        return false;
    }

    getStats() {
        return SPECIAL_STATS.map(stat => ({
            ...stat,
            value: this.getValue(stat.key),
            baseValue: this.values[stat.key],
            bonus: this.getBonus(stat.key),
            max: this.getMaximum(stat.key)
        }));
    }

    reset() {
        SPECIAL_STATS.forEach(stat => {
            this.values[stat.key] = BASE_VALUE;
        });
    }

    getState() {
        return {
            stats: this.getStats(),
            pointsRemaining: this.getPointsRemaining(),
            isSuperMutant: this.isSuperMutant,
            isComplete: this.getPointsRemaining() === 0
        };
    }
}
