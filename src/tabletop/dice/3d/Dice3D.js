
import * as PIXI from 'pixi.js';

import { createD20Geometry } from './DiceGeometry.js';

import {
    rotatePoint,
    projectPoint,
    dotProduct,
    shadeColor
} from './DiceProjection.js';

export class Dice3D {
    constructor(options = {}) {
        this.size = options.size ?? 70;
        this.color = options.color ?? 0xE8D7AE;

        this.x = options.x ?? 0;
        this.y = options.y ?? 0;

        this.rotation = {
            x: Math.random() * Math.PI,
            y: Math.random() * Math.PI,
            z: Math.random() * Math.PI
        };

        this.result = null;
        this.isRolling = false;
        this.dragging = false;

        this.geometry = createD20Geometry();

        this.container = new PIXI.Container();
        this.container.position.set(this.x, this.y);

        this.graphics = new PIXI.Graphics();
        this.container.addChild(this.graphics);

        this.faceLabels = this.geometry.faces.map(face => {
            const label = new PIXI.Text({
                text: String(face.value),
                style: {
                    fontFamily: 'Arial',
                    fontSize: 15,
                    fontWeight: 'bold',
                    fill: 0x252525
                }
            });

            label.anchor.set(0.5);
            this.container.addChild(label);

            return label;
        });

        this.container.eventMode = 'static';
        this.container.cursor = 'grab';
        this.container.hitArea = new PIXI.Circle(0, 0, 65);

        this.dragOffset = { x: 0, y: 0 };
        this.dragVelocity = { x: 0, y: 0 };
        this.lastPointerPosition = null;
        this.lastPointerTime = 0;

        this.animationTicker = null;
        this.animationCallback = null;

        this.onRollComplete = null;

        this.draw();
        this.enableDragging();
    }

    draw() {
        this.graphics.clear();

        const transformedVertices = this.geometry.vertices.map(vertex => {
            const rotated = rotatePoint(vertex, this.rotation);
            return projectPoint(rotated);
        });

        const cameraDirection = [0, 0.42, 0.907];
        const lightDirection = [0.4, 0.8, 0.6];

        const visibleFaces = this.geometry.faces
            .map((face, index) => {
                const normal = rotatePoint(face.normal, this.rotation);
                const center = rotatePoint(face.center, this.rotation);

                return {
                    face,
                    index,
                    normal,
                    center,
                    depth: projectPoint(center).depth
                };
            })
            .filter(item =>
                dotProduct(item.normal, cameraDirection) > 0.02
            )
            .sort((a, b) => a.depth - b.depth);

        // Draw far faces before near faces.
        for (const item of visibleFaces) {
            const points = [];

            for (const vertexIndex of item.face.indices) {
                const point = transformedVertices[vertexIndex];

                points.push(point.x, point.y);
            }

            const brightness = Math.max(
                0.3,
                dotProduct(item.normal, lightDirection)
            );

            this.graphics
                .poly(points)
                .fill(shadeColor(this.color, brightness))
                .stroke({
                    color: shadeColor(this.color, 0.45),
                    width: 1.5
                });
        }

        // Position numbers on visible faces.
        const visibleIndices = new Set(
            visibleFaces.map(item => item.index)
        );

        for (let i = 0; i < this.geometry.faces.length; i++) {
            const face = this.geometry.faces[i];
            const label = this.faceLabels[i];

            const center = rotatePoint(face.center, this.rotation);
            const projected = projectPoint(center);

            label.position.set(projected.x, projected.y);
            label.scale.set(
                Math.max(0.65, projected.scale / 45)
            );

            label.visible = visibleIndices.has(i);
        }
    }

    setColor(color) {
        this.color = color;
        this.draw();
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;

        this.container.position.set(x, y);
    }

    getTopFace() {
        let topFace = this.geometry.faces[0];
        let highestY = -Infinity;

        for (const face of this.geometry.faces) {
            const normal = rotatePoint(face.normal, this.rotation);

            if (normal[1] > highestY) {
                highestY = normal[1];
                topFace = face;
            }
        }

        return topFace;
    }

    enableDragging() {
        this.container.on('pointerdown', event => {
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

        this.container.on('globalpointermove', event => {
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

        this.container.on('pointerup', () => this.releaseDie());
        this.container.on('pointerupoutside', () => this.releaseDie());
    }

    releaseDie() {
        if (!this.dragging) return;

        this.dragging = false;
        this.container.cursor = 'grab';

        const speed = Math.hypot(
            this.dragVelocity.x,
            this.dragVelocity.y
        );

        if (speed > 0.04) {
            this.throwDie(this.dragVelocity);
        }
    }

    throwDie(velocity = null) {
        if (this.isRolling) return Promise.resolve(this.result);

        const vx = velocity?.x ?? (Math.random() - 0.5) * 0.6;
        const vy = velocity?.y ?? (Math.random() - 0.5) * 0.6;

        let moveX = vx;
        let moveY = vy;

        const speed = Math.hypot(moveX, moveY);

        this.isRolling = true;

        let angular = {
            x: (0.12 + Math.random() * 0.2) * (Math.random() < 0.5 ? -1 : 1),
            y: (0.12 + Math.random() * 0.2) * (Math.random() < 0.5 ? -1 : 1),
            z: (0.12 + Math.random() * 0.2) * (Math.random() < 0.5 ? -1 : 1)
        };

        let elapsed = 0;

        const startBounce = Math.min(40, 15 + speed * 35);

        return new Promise(resolve => {
            const ticker = PIXI.Ticker.shared;

            const callback = tickerData => {
                const delta = tickerData.deltaMS;
                const frameScale = delta / 16.67;

                elapsed += delta;

                this.x += moveX * delta;
                this.y += moveY * delta;

                // Move and tumble together.
                this.rotation.x += angular.x * frameScale;
                this.rotation.y += angular.y * frameScale;
                this.rotation.z += angular.z * frameScale;

                const friction = Math.pow(0.94, frameScale);
                const spinFriction = Math.pow(0.965, frameScale);

                moveX *= friction;
                moveY *= friction;

                angular.x *= spinFriction;
                angular.y *= spinFriction;
                angular.z *= spinFriction;

                const progress = Math.min(elapsed / 2200, 1);

                const bounce =
                    Math.abs(Math.sin(elapsed * 0.018)) *
                    startBounce *
                    (1 - progress);

                this.container.position.set(
                    this.x,
                    this.y - bounce
                );

                this.draw();

                const remainingSpeed = Math.hypot(moveX, moveY);

                if (remainingSpeed < 0.015 || elapsed > 2500) {
                    ticker.remove(callback);

                    this.animationTicker = null;
                    this.animationCallback = null;

                    this.container.position.set(this.x, this.y);

                    // Identify the upward-facing face.
                    this.result = this.getTopFace().value;

                    this.isRolling = false;
                    this.draw();

                    this.onRollComplete?.(this.result, this);

                    resolve(this.result);
                }
            };

            this.animationTicker = ticker;
            this.animationCallback = callback;

            ticker.add(callback);
        });
    }

    destroy() {
        if (this.animationTicker && this.animationCallback) {
            this.animationTicker.remove(this.animationCallback);
        }

        this.container.destroy({
            children: true
        });
    }
}
