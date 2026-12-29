
import * as PIXI from 'pixi.js';

export class Dice {
    constructor(options = {}) {
        this.size = options.size ?? 70;
        this.x = options.x ?? 0;
        this.y = options.y ?? 0;

        this.result = null;
        this.isRolling = false;
        this.dragging = false;

        this.animationTicker = null;
        this.animationCallback = null;

        this.dragOffset = { x: 0, y: 0 };
        this.dragVelocity = { x: 0, y: 0 };
        this.lastPointerPosition = null;
        this.lastPointerTime = 0;

        this.container = new PIXI.Container();
        this.container.position.set(this.x, this.y);

        // Soft shadow beneath the die.
        this.shadowGraphics = new PIXI.Graphics();
        this.container.addChild(this.shadowGraphics);

        // Main die artwork.
        this.graphics = new PIXI.Graphics();
        this.container.addChild(this.graphics);

        this.resultText = new PIXI.Text({
            text: '?',
            style: {
                fontFamily: 'Arial',
                fontSize: this.size * 0.4,
                fontWeight: 'bold',
                fill: 0x252525
            }
        });

        this.resultText.anchor.set(0.5);
        this.container.addChild(this.resultText);

        this.draw();
        this.enableDragging();
    }

    
    draw() {
        const half = this.size / 2;

        const points = [
            0, -half,
            half * 0.9, -half * 0.2,
            half * 0.65, half * 0.8,
            0, half,
            -half * 0.65, half * 0.8,
            -half * 0.9, -half * 0.2
        ];

        this.graphics.clear();
        this.shadowGraphics.clear();

        // Shadow.
        const shadowPoints = points.map((value, index) =>
            index % 2 === 0 ? value : value + 7
        );

        this.shadowGraphics
            .poly(shadowPoints)
            .fill({
                color: 0x000000,
                alpha: 0.35
            });

        // Outer die body.
        this.graphics
            .poly(points)
            .fill(0xE8D7AE)
            .stroke({
                color: 0x59452B,
                width: 3
            });

        // Dark lower facet for depth.
        this.graphics
            .poly([
                -half * 0.65, half * 0.8,
                0, half,
                half * 0.65, half * 0.8,
                half * 0.52, half * 0.65,
                -half * 0.52, half * 0.65
            ])
            .fill({
                color: 0x9B8053,
                alpha: 0.3
            });

        // Upper face highlight.
        this.graphics
            .poly([
                0, -half,
                half * 0.9, -half * 0.2,
                half * 0.72, -half * 0.15,
                0, -half * 0.82,
                -half * 0.72, -half * 0.15,
                -half * 0.9, -half * 0.2
            ])
            .fill({
                color: 0xFFFFFF,
                alpha: 0.22
            });

        // Inner bevel.
        this.graphics
            .poly([
                0, -half * 0.82,
                half * 0.72, -half * 0.15,
                half * 0.52, half * 0.65,
                0, half * 0.82,
                -half * 0.52, half * 0.65,
                -half * 0.72, -half * 0.15
            ])
            .stroke({
                color: 0xB49A69,
                width: 1.5
            });

        this.container.hitArea = new PIXI.Polygon(points);
    }


    setResult(value) {
        this.result = value;
        this.resultText.text = String(value);
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
        this.container.position.set(x, y);
    }

    rollD20() {
        const values = new Uint32Array(1);
        const maxRange = Math.floor(0x100000000 / 20) * 20;

        let value;

        do {
            crypto.getRandomValues(values);
            value = values[0];
        } while (value >= maxRange);

        return (value % 20) + 1;
    }

    enableDragging() {
        this.container.eventMode = 'static';
        this.container.cursor = 'grab';

        this.container.on('pointerdown', (event) => {
            if (this.isRolling) return;

            this.dragging = true;
            this.dragVelocity = { x: 0, y: 0 };
            this.container.cursor = 'grabbing';

            const position = event.getLocalPosition(
                this.container.parent
            );

            this.dragOffset = {
                x: this.container.x - position.x,
                y: this.container.y - position.y
            };

            this.lastPointerPosition = position;
            this.lastPointerTime = Date.now();
        });

        this.container.on('globalpointermove', (event) => {
            if (!this.dragging) return;

            const position = event.getLocalPosition(
                this.container.parent
            );

            const now = Date.now();
            const elapsed = Math.max(now - this.lastPointerTime, 1);

            this.dragVelocity = {
                x: (position.x - this.lastPointerPosition.x) / elapsed,
                y: (position.y - this.lastPointerPosition.y) / elapsed
            };

            this.setPosition(
                position.x + this.dragOffset.x,
                position.y + this.dragOffset.y
            );

            this.lastPointerPosition = position;
            this.lastPointerTime = now;
        });

        this.container.on('pointerup', () => {
            this.releaseDie();
        });

        this.container.on('pointerupoutside', () => {
            this.releaseDie();
        });
    }

    releaseDie() {
        if (!this.dragging) return;

        this.dragging = false;
        this.container.cursor = 'grab';

        const velocity = { ...this.dragVelocity };

        const speed = Math.sqrt(
            velocity.x * velocity.x +
            velocity.y * velocity.y
        );

        if (speed > 0.04) {
            this.animateToss(velocity);
        } else {
            this.animateRoll(this.rollD20());
        }
    }


animateToss(velocity) {
    if (this.isRolling) return;

    this.isRolling = true;

    let vx = velocity.x;
    let vy = velocity.y;

    let elapsed = 0;
    let numberTimer = 0;

    const duration = 1600;

    const startX = this.container.x;
    const startY = this.container.y;

    const initialSpeed = Math.hypot(vx, vy);

    // More movement when the player throws harder.
    const spinDirection = Math.random() < 0.5 ? -1 : 1;
    const rotations = Math.max(
        4,
        Math.min(8, 4 + initialSpeed * 0.15)
    );

    const ticker = PIXI.Ticker.shared;

    this.animationTicker = ticker;

    this.animationCallback = (tickerData) => {
        const delta = tickerData.deltaMS;

        elapsed += delta;
        numberTimer += delta;

        const progress = Math.min(elapsed / duration, 1);

        // Same easing used by animateRoll.
        const easedProgress =
            1 - Math.pow(1 - progress, 3);

        // Same tumbling animation as animateRoll.
        this.container.rotation =
            Math.PI * 2 * rotations * easedProgress * spinDirection;

        // Same bounce animation as animateRoll.
        const bounceHeight = 35 * (1 - progress);

        const bounce =
            Math.abs(Math.sin(elapsed * 0.018)) * bounceHeight;

        // Travel across the table while bouncing.
        const travelProgress = progress;

        this.container.x =
            startX + vx * duration * 0.06 * travelProgress;

        this.container.y =
            startY + vy * duration * 0.06 * travelProgress - bounce;

        // Cycle through numbers during the animation.
        if (numberTimer >= 65 && progress < 1) {
            this.resultText.text =
                String(Math.floor(Math.random() * 20) + 1);

            numberTimer = 0;
        }

        // Finish the toss.
        if (progress >= 1) {
            this.stopAnimation();

            this.container.rotation = 0;

            this.x = this.container.x;
            this.y = this.container.y;

            const finalResult =
                Math.floor(Math.random() * 20) + 1;

            this.setResult(finalResult);

            this.isRolling = false;
        }
    };

    ticker.add(this.animationCallback);
}


    animateRoll(finalResult, duration = 1200) {
        if (this.isRolling) {
            return Promise.resolve(this.result);
        }

        this.isRolling = true;
        this.stopAnimation();

        const startY = this.container.y;

        let elapsed = 0;
        let numberTimer = 0;

        return new Promise(resolve => {
            this.animationTicker = PIXI.Ticker.shared;

            this.animationCallback = (ticker) => {
                const delta = ticker.deltaMS;

                elapsed += delta;
                numberTimer += delta;

                const progress = Math.min(elapsed / duration, 1);

                const rotations = 4;
                const easedProgress = 1 - Math.pow(1 - progress, 3);

                this.container.rotation =
                    Math.PI * 2 * rotations * easedProgress;

                const bounceHeight = 35 * (1 - progress);

                this.container.y =
                    startY -
                    Math.abs(Math.sin(elapsed * 0.018)) * bounceHeight;

                if (numberTimer >= 65 && progress < 1) {
                    this.resultText.text =
                        String(Math.floor(Math.random() * 20) + 1);

                    numberTimer = 0;
                }

                if (progress >= 1) {
                    this.stopAnimation();

                    this.container.rotation = 0;
                    this.container.y = startY;

                    this.x = this.container.x;
                    this.y = this.container.y;

                    this.setResult(finalResult);
                    this.isRolling = false;

                    resolve(finalResult);
                }
            };

            this.animationTicker.add(this.animationCallback);
        });
    }

    stopAnimation() {
        if (this.animationTicker && this.animationCallback) {
            this.animationTicker.remove(this.animationCallback);
        }

        this.animationTicker = null;
        this.animationCallback = null;
    }

    destroy() {
        this.stopAnimation();

        this.container.destroy({
            children: true
        });
    }
}
