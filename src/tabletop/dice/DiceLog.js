
export class DiceLog {
    constructor() {
        this.entries = [];
        this.onEntryAdded = null;
    }

    addRoll(playerName, rollData) {
        const entry = {
            id: crypto.randomUUID(),
            playerName: playerName ?? 'Unknown Player',
            diceCount: rollData.count,
            diceSides: rollData.sides,
            results: [...rollData.results],
            total: rollData.total,
            timestamp: Date.now()
        };

        this.entries.push(entry);

        this.onEntryAdded?.(entry);

        return entry;
    }

    getEntries() {
        return [...this.entries];
    }

    clear() {
        this.entries = [];
    }

    destroy() {
        this.clear();
        this.onEntryAdded = null;
    }
}
