
import { Dice3D } from './Dice3D.js';

export class Dice3DController {
    constructor(container, options = {}) {
        this.container = container;
        this.dice = [];
        this.history = [];

        this.onRollComplete = null;

        const count = options.count ?? 2;

        for (let i = 0; i < count; i++) {
            this.addDie();
        }
    }

    addDie(options = {}) {
        const index = this.dice.length;

        const spacing = 110;

        const die = new Dice3D({
            size: options.size ?? 70,
            color: options.color ?? 0xE8D7AE,

            x: options.x ?? (
                (index - 0.5) * spacing
            ),

            y: options.y ?? 0
        });

        die.onRollComplete = result => {
            const entry = {
                result,
                timestamp: Date.now(),
                die
            };

            this.history.push(entry);
            this.onRollComplete?.(entry);
        };

        this.container.addChild(die.container);
        this.dice.push(die);

        return die;
    }

    removeDie(die) {
        const index = this.dice.indexOf(die);

        if (index === -1) return;

        die.destroy();
        this.dice.splice(index, 1);
    }

    setColor(color) {
        this.dice.forEach(die => {
            die.setColor(color);
        });
    }

    setDieColor(index, color) {
        this.dice[index]?.setColor(color);
    }

    async rollAll() {
        return Promise.all(
            this.dice.map(die => die.throwDie())
        );
    }

    getHistory() {
        return [...this.history];
    }

    clearHistory() {
        this.history = [];
    }

    destroy() {
        this.dice.forEach(die => die.destroy());

        this.dice = [];
        this.history = [];
    }
}
