
import * as PIXI from 'pixi.js';

export class MapController {

    constructor(world) {

        this.world = world;

        // Dedicated map layer
        this.container = new PIXI.Container();

        this.world.addChild(this.container);

        // Current map
        this.currentMap = null;

        this.currentMapId = null;

        this.maps = new Map();

        // Map change callbacks
        this.listeners = [];

    }

    // Register available maps
    registerMap(id, imageUrl) {

        this.maps.set(id, {
            id,
            imageUrl
        });

    }

    // Load a map
    async loadMap(id) {

        const mapData = this.maps.get(id);

        if (!mapData) {
            console.error(`Map not found: ${id}`);
            return;
        }

        try {

            // Load texture
            const texture = await PIXI.Assets.load(
                mapData.imageUrl
            );

            // Create sprite
            const newMap = new PIXI.Sprite(texture);

            // Center the image
            newMap.anchor.set(0.5);

            // Remove previous map
            this.container.removeChildren();

            if (this.currentMap) {
                this.currentMap.destroy();
            }

            // Add new map
            this.currentMap = newMap;

            this.currentMapId = id;

            this.container.addChild(newMap);

            // Notify other systems
            this.notifyMapChanged();

            return newMap;

        } catch (error) {

            console.error('Failed to load map:', error);

        }

    }

    // Get current map
    getCurrentMap() {

        return this.currentMap;

    }

    // Get current map information
    getMapInfo() {

        if (!this.currentMap) return null;

        return {
            id: this.currentMapId,
            width: this.currentMap.texture.width,
            height: this.currentMap.texture.height
        };

    }

    // Subscribe to map changes
    onMapChanged(callback) {

        this.listeners.push(callback);

    }

    // Notify subscribers
    notifyMapChanged() {

        const mapInfo = this.getMapInfo();

        this.listeners.forEach(callback => {
            callback(mapInfo, this.currentMap);
        });

    }

    // Clean up
    destroy() {

        this.listeners = [];

        if (this.currentMap) {
            this.currentMap.destroy();
        }

        this.container.destroy({
            children: true
        });

    }

}
