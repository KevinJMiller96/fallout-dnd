
import * as PIXI from 'pixi.js';

import { MapController } from './map/MapController.js';
import { CameraController } from './camera/CameraController.js';
import { GridController } from './grid/GridController.js';
import { TokenController } from './tokens/TokenController.js';
import { TokenInteractionController } from './tokens/TokenInteractionController.js';
import { TokenPlacementController } from './tokens/TokenPlacementController.js';
import { DiceController } from './dice/DiceController.js';
import { DiceRollLog } from './dice/3d/DiceRollLog.js';

import raiderToken from '../assets/tokens/raider.png';

import { RoleController } from './roles/RoleController.js';
import { TokenLibrary } from './tokens/TokenLibrary.js';
import { TokenInspectorController } from './tokens/TokenInspectorController.js';
import { FogOfWarController } from './effects/FogOfWarController.js';

import { PipBoy } from '../pipboy/Pipboy.js';

export class VirtualSpace {
    constructor(container) {
        this.container = container;

        this.app = null;
        this.world = null;

        this.diceContainer = null;
        this.diceController = null;
        this.diceRollLog = null;

        this.mapController = null;
        this.camera = null;
        this.grid = null;

        this.roleController = null;
        this.tokenLibrary = null;
        this.tokenPlacement = null;
        this.tokenInspector = null;

        this.fogOfWar = null;

        this.pipboy = null;

        this.tokenController = null;
        this.tokenInteraction = null;

        this.isInitialized = false;
        this.isDestroyed = false;

        this.handleKeyDown = this.handleKeyDown.bind(this);
    }

    async initialize() {
        // Prevent duplicate initialization.
        if (this.isInitialized || this.app || this.isDestroyed) {
            return;
        }

        this.app = new PIXI.Application();

        await this.app.init({
            resizeTo: this.container,
            background: '#171717',
            antialias: true,
            resolution: window.devicePixelRatio || 1,
            autoDensity: true
        });

        if (this.isDestroyed) {
            this.app.destroy(
                { removeView: true },
                { children: true }
            );
            this.app = null;
            return;
        }

        this.container.appendChild(this.app.canvas);

        // Create world.
        this.world = new PIXI.Container();
        this.app.stage.addChild(this.world);

        // Create role controller FIRST.
        this.roleController = new RoleController();

        // Initialize maps.
        this.mapController = new MapController(this.world);

        this.mapController.registerMap(
            'wasteland',
            '/src/assets/maps/wasteland.png'
        );

        this.mapController.registerMap(
            'subway',
            '/src/assets/maps/subway.png'
        );

        await this.mapController.loadMap('wasteland');

        // Camera.
        this.camera = new CameraController(
            this.app,
            this.world,
            this.mapController.getCurrentMap()
        );

        // Grid.
        this.grid = new GridController(
            this.world,
            this.mapController.getCurrentMap()
        );

        // Fog of war.
        this.fogOfWar = new FogOfWarController(
            this.world,
            this.roleController,
            this.app.renderer
        );

        this.fogOfWar.setMap(
            this.mapController.getMapInfo(),
            this.mapController.getCurrentMap()
        );

        // Tokens.
        this.tokenController = new TokenController(
            this.world,
            this.mapController.getMapInfo(),
            { useLocalCache: true }
        );

        this.fogOfWar.setTokenController(this.tokenController);

        // Ensure non-player tokens render below fog.
        this.world.addChildAt(
            this.tokenController.container,
            this.world.getChildIndex(this.fogOfWar.container)
        );

        // Ensure player tokens render above fog.
        this.world.addChild(this.tokenController.playerContainer);

        // Dice layer: above everything on the tabletop.
        this.diceContainer = new PIXI.Container();
        this.diceContainer.label = 'DiceLayer';
        this.world.addChild(this.diceContainer);

        this.diceController = new DiceController(this.diceContainer);
        this.diceRollLog = new DiceRollLog(this.container);

        // Pip-Boy interface.
        this.pipboy = new PipBoy(this.container);

        // Token library.
        this.tokenLibrary = new TokenLibrary();

        this.tokenLibrary.register({
            id: 'raider',
            name: 'Raider',
            imageUrl: raiderToken,
            width: 64,
            height: 64
        });

        this.tokenLibrary.register({
            id: 'player',
            name: 'Player Piece',
            shape: 'circle',
            color: 0x2588E8,
            width: 32,
            height: 32
        });

        // Token interaction.
        this.tokenInteraction = new TokenInteractionController(
            this.app,
            this.world,
            this.tokenController,
            this.roleController
        );

        // Create the Overseer token inspector.
        this.tokenInspector = new TokenInspectorController(
            this.app,
            this.tokenController,
            this.tokenInteraction,
            this.roleController
        );

        // Token placement and toolbar.
        this.tokenPlacement = new TokenPlacementController(
            this.app,
            this.world,
            this.camera,
            this.tokenController,
            this.tokenLibrary,
            this.roleController
        );

        // Temporary test Raider.
        if (this.tokenController.tokens.length === 0) {
            await this.tokenController.addToken({
                mapId: 'wasteland',
                name: 'Raider',
                imageUrl: raiderToken,
                x: 500,
                y: 300,
                width: 64,
                height: 64
            });
        }

        // Main tabletop keyboard controls.
        window.addEventListener('keydown', this.handleKeyDown);

        this.isInitialized = true;
    }

    async handleKeyDown(event) {
        if (
            event.target?.tagName === 'INPUT' ||
            event.target?.tagName === 'SELECT' ||
            event.target?.tagName === 'TEXTAREA' ||
            event.target?.isContentEditable
        ) {
            return;
        }

        // Pip-Boy toggle.
        if (event.key === 'Tab') {
            event.preventDefault();

            if (!event.repeat) {
                this.pipboy?.toggle();
            }

            return;
        }

        // Don't trigger tabletop shortcuts while Pip-Boy is visible.
        if (this.pipboy?.isVisible) return;

        // Map switching.
        if (event.key.toLowerCase() === 'w') {
            this.switchMap('wasteland');
        }

        if (event.key.toLowerCase() === 'g') {
            this.switchMap('subway');
        }

        // Temporary dice testing shortcut.
        if (event.key.toLowerCase() === 'r' && !event.repeat) {
            await this.diceController.roll(2, 'Player 1');
        }
    }

    async switchMap(mapId) {
        if (this.isDestroyed || !this.mapController) {
            return;
        }

        this.tokenPlacement?.cancelPlacement();

        await this.mapController.loadMap(mapId);

        if (this.isDestroyed) return;

        // Capture the new map instance once.
        const mapSprite = this.mapController.getCurrentMap();
        const mapInfo = this.mapController.getMapInfo();

        this.camera.map = mapSprite;
        this.camera.fitMap();

        this.grid.map = mapSprite;
        this.grid.drawGrid();

        await this.tokenController.setActiveMap(mapInfo);

        if (this.isDestroyed) return;

        this.fogOfWar.setMap(mapInfo, mapSprite);

        this.tokenInteraction?.clearSelection();
    }

    destroy() {
        if (this.isDestroyed) {
            return;
        }

        this.isDestroyed = true;

        // Remove global keyboard listener.
        window.removeEventListener('keydown', this.handleKeyDown);

        // Cancel any active token placement.
        this.tokenPlacement?.cancelPlacement();

        // Clean up interface elements.
        this.pipboy?.destroy?.();
        this.diceRollLog?.destroy?.();

        // Clean up controllers that expose destroy methods.
        this.tokenPlacement?.destroy?.();
        this.tokenInspector?.destroy?.();
        this.tokenInteraction?.destroy?.();
        this.tokenController?.destroy?.();
        this.fogOfWar?.destroy?.();
        this.grid?.destroy?.();
        this.camera?.destroy?.();
        this.diceController?.destroy?.();
        this.mapController?.destroy?.();

        // Destroy the Pixi application and its display objects.
        if (this.app) {
            this.app.destroy(
                { removeView: true },
                { children: true }
            );
        }

        // Make sure the canvas is no longer attached.
        this.app?.canvas?.remove();

        // Clear references.
        this.app = null;
        this.world = null;

        this.diceContainer = null;
        this.diceController = null;
        this.diceRollLog = null;

        this.mapController = null;
        this.camera = null;
        this.grid = null;

        this.roleController = null;
        this.tokenLibrary = null;
        this.tokenPlacement = null;
        this.tokenInspector = null;

        this.fogOfWar = null;
        this.pipboy = null;

        this.tokenController = null;
        this.tokenInteraction = null;

        this.isInitialized = false;
    }
}
