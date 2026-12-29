
export class DiceRoller {

    // Roll one die with the specified number of sides.
    rollDie(sides = 20) {
        if (!Number.isInteger(sides) || sides < 2) {
            throw new Error('Dice must have at least 2 sides.');
        }

        // Cryptographically strong random integer.
        const randomValues = new Uint32Array(1);
        const maxRange = Math.floor(0x100000000 / sides) * sides;

        let value;

        do {
            crypto.getRandomValues(randomValues);
            value = randomValues[0];
        } while (value >= maxRange);

        return (value % sides) + 1;
    }

    // Roll multiple dice.
    rollDice(count = 2, sides = 20) {
        if (!Number.isInteger(count) || count < 1) {
            throw new Error('You must roll at least one die.');
        }

        const results = [];

        for (let i = 0; i < count; i++) {
            results.push(this.rollDie(sides));
        }

        return {
            count,
            sides,
            results,
            total: results.reduce((sum, result) => sum + result, 0)
        };
    }

}
