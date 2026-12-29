
import { Dice } from './Dice.js';

export class DiceRenderer {
    constructor(diceContainer) {
        this.diceContainer = diceContainer;

        this.dice = [];
    }

    // Create and display a new die.
    createDie(options = {}) {
        const die = new Dice(options);

        this.diceContainer.addChild(die.container);
        this.dice.push(die);

        return die;
    }

    // Create multiple dice.
    createDice(count, options = {}) {
        const dice = [];

        for (let i = 0; i < count; i++) {
            const die = this.createDie({
                ...options,
                x: options.startX !== undefined
                    ? options.startX + (i * (options.spacing ?? 100))
                    : (i - (count - 1) / 2) * (options.spacing ?? 100),
                y: options.startY ?? 0
            });

            dice.push(die);
        }

        return dice;
    }

    // Remove one die.
    removeDie(die) {
        const index = this.dice.indexOf(die);

        if (index === -1) return;

        die.destroy();
        this.dice.splice(index, 1);
    }

    // Remove every die.
    clearDice() {
        for (const die of this.dice) {
            die.destroy();
        }

        this.dice = [];
    }

    // Clean up the renderer.
    destroy() {
        this.clearDice();
    }
}
