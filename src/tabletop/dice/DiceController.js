
import { DiceRenderer } from './DiceRenderer.js';
import { DiceRoller } from './DiceRoller.js';
import { DiceLog } from './DiceLog.js';

export class DiceController {
    constructor(diceContainer) {
        this.diceContainer = diceContainer;

        this.renderer = new DiceRenderer(diceContainer);
        this.roller = new DiceRoller();
        this.log = new DiceLog();

        this.defaultDiceCount = 2;
        this.playerName = 'Player';

        this.isRolling = false;
        this.dice = [];

        this.onRollComplete = null;

        // Create the initial two D20s.
        this.ensureDiceCount(this.defaultDiceCount);
    }

    // Ensure the correct number of dice exist.
    ensureDiceCount(count) {
        while (this.dice.length < count) {
            const die = this.renderer.createDie({
                size: 70,
                x: (this.dice.length - (count - 1) / 2) * 100,
                y: 0
            });

            this.dice.push(die);
        }

        while (this.dice.length > count) {
            const die = this.dice.pop();
            this.renderer.removeDie(die);
        }

        // Reposition dice evenly around the center.
        this.dice.forEach((die, index) => {
            const x = (index - (count - 1) / 2) * 100;
            die.setPosition(x, 0);
        });
    }

    // Roll the requested number of D20s.
    async roll(count = this.defaultDiceCount, playerName = this.playerName) {
        if (this.isRolling) {
            console.warn('Dice are already rolling.');
            return null;
        }

        if (!Number.isInteger(count) || count < 1) {
            throw new Error('Dice count must be at least 1.');
        }

        this.isRolling = true;

        try {
            // Generate random results.
            const rollData = this.roller.rollDice(count, 20);

            // Create or remove dice as needed.
            this.ensureDiceCount(count);

            // Animate all dice simultaneously.
            await Promise.all(
                this.dice.map((die, index) =>
                    die.animateRoll(rollData.results[index])
                )
            );

            // Record the completed roll.
            const logEntry = this.log.addRoll(playerName, rollData);

            const completedRoll = {
                ...rollData,
                playerName,
                logEntry
            };

            // Notify other systems.
            this.onRollComplete?.(completedRoll);

            return completedRoll;

        } finally {
            this.isRolling = false;
        }
    }

    getRollHistory() {
        return this.log.getEntries();
    }

    clearHistory() {
        this.log.clear();
    }

    destroy() {
        this.renderer.destroy();
        this.log.destroy();

        this.dice = [];
    }
}
