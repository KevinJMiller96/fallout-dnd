
export class DiceRollLog {
    constructor(container) {
        this.container = container;
        this.entries = [];
        this.maxEntries = 10;

        this.element = document.createElement('div');

        Object.assign(this.element.style, {
            position: 'absolute',
            right: '20px',
            bottom: '20px',
            width: '240px',
            maxHeight: '300px',
            overflowY: 'auto',
            padding: '14px',
            background: 'rgba(20, 20, 20, 0.92)',
            border: '1px solid #555',
            borderRadius: '8px',
            color: '#eee',
            fontFamily: 'Arial, sans-serif',
            zIndex: '100',
            pointerEvents: 'auto'
        });

        this.container.style.position = 'relative';
        this.container.appendChild(this.element);

        this.render();
    }

    addRoll(playerName, result) {
        this.entries.unshift({
            playerName,
            result,
            time: new Date()
        });

        this.entries = this.entries.slice(
            0,
            this.maxEntries
        );

        this.render();
    }

    clear() {
        this.entries = [];
        this.render();
    }

    render() {
        this.element.innerHTML = '';

        const heading = document.createElement('div');

        heading.textContent = 'DICE HISTORY';

        Object.assign(heading.style, {
            fontSize: '12px',
            fontWeight: 'bold',
            letterSpacing: '2px',
            marginBottom: '12px',
            color: '#d6bd8a'
        });

        this.element.appendChild(heading);

        if (this.entries.length === 0) {
            const empty = document.createElement('div');

            empty.textContent = 'No rolls yet.';

            empty.style.color = '#888';
            empty.style.fontSize = '13px';

            this.element.appendChild(empty);
            return;
        }

        for (const entry of this.entries) {
            const row = document.createElement('div');

            Object.assign(row.style, {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 0',
                borderTop: '1px solid #444'
            });

            const player = document.createElement('div');

            player.textContent = entry.playerName;

            Object.assign(player.style, {
                fontSize: '13px',
                color: '#ccc'
            });

            const result = document.createElement('div');

            result.textContent = entry.result;

            Object.assign(result.style, {
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#e8d7ae'
            });

            row.appendChild(player);
            row.appendChild(result);

            this.element.appendChild(row);
        }
    }

    destroy() {
        this.element.remove();
    }
}
