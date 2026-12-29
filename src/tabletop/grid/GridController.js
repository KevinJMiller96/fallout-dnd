
import * as PIXI from 'pixi.js';

export class GridController {

    constructor(world, map) {

        this.world = world;
        this.map = map;

        // Grid configuration
        this.cellSize = 50;
        this.gridColor = 0xffffff;
        this.gridAlpha = 0.35;
        this.visible = true;

        // Grid graphics
        this.graphics = new PIXI.Graphics();

        this.world.addChild(this.graphics);

        this.drawGrid();
    }

    drawGrid() {

        this.graphics.clear();

        const width = this.map.texture.width;
        const height = this.map.texture.height;

        // Vertical lines
        for (let x = 0; x <= width; x += this.cellSize) {

            this.graphics
                .moveTo(x - width / 2, -height / 2)
                .lineTo(x - width / 2, height / 2);

        }

        // Horizontal lines
        for (let y = 0; y <= height; y += this.cellSize) {

            this.graphics
                .moveTo(-width / 2, y - height / 2)
                .lineTo(width / 2, y - height / 2);

        }

        this.graphics.stroke({
            color: this.gridColor,
            alpha: this.gridAlpha,
            width: 1
        });

        this.graphics.visible = this.visible;

    }

    // Change grid visibility
    toggle() {

        this.visible = !this.visible;

        this.graphics.visible = this.visible;

    }

    // Set grid cell size
    setCellSize(size) {

        this.cellSize = size;

        this.drawGrid();

    }

    // Set grid opacity
    setOpacity(opacity) {

        this.gridAlpha = opacity;

        this.drawGrid();

    }

    // Set grid color
    setColor(color) {

        this.gridColor = color;

        this.drawGrid();

    }

    // Remove grid
    destroy() {

        this.world.removeChild(this.graphics);

        this.graphics.destroy();

    }

}
