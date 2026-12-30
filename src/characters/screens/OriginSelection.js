
import { origins } from '../data/origins.js';
import '../../styles/origin-selection.css';

export class OriginSelection {
    constructor(options = {}) {
        this.onNext = options.onNext ?? (() => {});
        this.selectedIndex = options.selectedOriginId
            ? Math.max(0, origins.findIndex(
                origin => origin.id === options.selectedOriginId
            ))
            : 0;

        this.element = document.createElement('div');
        this.element.classList.add('origin-selection');

        this.render();

        this.handleKeyDown = (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.previousOrigin();
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.nextOrigin();
            }

            if (event.key === 'Enter') {
                event.preventDefault();
                this.onNext(this.getSelectedOrigin());
            }
        };

        document.addEventListener('keydown', this.handleKeyDown);
    }

    getSelectedOrigin() {
        return origins[this.selectedIndex];
    }

    previousOrigin() {
        this.selectedIndex =
            (this.selectedIndex - 1 + origins.length) % origins.length;

        this.render();
    }

    nextOrigin() {
        this.selectedIndex =
            (this.selectedIndex + 1) % origins.length;

        this.render();
    }

    selectOrigin(index) {
        if (index < 0 || index >= origins.length) return;

        this.selectedIndex = index;
        this.render();
    }

    render() {
        const origin = this.getSelectedOrigin();

        this.element.innerHTML = `
            <div class="origin-header">
                <div class="origin-eyebrow">
                    ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM
                </div>
                <h1>SELECT YOUR ORIGIN</h1>
                <div class="origin-counter">
                    ORIGIN ${String(this.selectedIndex + 1).padStart(2, '0')}
                    / ${String(origins.length).padStart(2, '0')}
                </div>
            </div>

            <div class="origin-content">
                <button
                    class="origin-arrow origin-previous"
                    aria-label="Previous origin"
                >
                    &#9664;
                </button>

                <div class="origin-display">
                    <div class="origin-image-frame">
                        <img
                            class="origin-image"
                            src="${origin.image}"
                            alt="${origin.name}"
                        >

                        <div
                            class="origin-image-tint"
                            style="--origin-image: url('${origin.image}')"
                            aria-hidden="true"
                        ></div>
                    </div>

                    <div class="origin-details">
                        <h2>${origin.name}</h2>
                        <p>${origin.description}</p>
                        <div class="origin-trait">
                            <span>ORIGIN TRAIT:</span>
                            ${origin.trait}
                        </div>
                    </div>
                </div>

                <button
                    class="origin-arrow origin-next"
                    aria-label="Next origin"
                >
                    &#9654;
                </button>
            </div>

            <div class="origin-navigation">
                <div class="origin-dots">
                    ${origins.map((item, index) => `
                        <button
                            class="origin-dot ${
                                index === this.selectedIndex ? 'active' : ''
                            }"
                            data-index="${index}"
                            aria-label="Select ${item.name}"
                        ></button>
                    `).join('')}
                </div>

                <button class="origin-next-button">NEXT</button>
            </div>
        `;

        this.element.querySelector('.origin-previous')
            .addEventListener('click', () => this.previousOrigin());

        this.element.querySelector('.origin-next')
            .addEventListener('click', () => this.nextOrigin());

        this.element.querySelectorAll('.origin-dot')
            .forEach((dot) => {
                dot.addEventListener('click', () => {
                    this.selectOrigin(Number(dot.dataset.index));
                });
            });

        this.element.querySelector('.origin-next-button')
            .addEventListener('click', () => {
                this.onNext(this.getSelectedOrigin());
            });
    }

    destroy() {
        document.removeEventListener('keydown', this.handleKeyDown);
        this.element.remove();
    }
}
