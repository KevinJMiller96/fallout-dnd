
export class CameraController {

    constructor(app, world, map) {

        this.isInteractionBlocked = false;

        this.app = app;
        this.world = world;
        this.map = map;

        // Zoom settings
        this.minZoom = 0.7;
        this.maxZoom = 4;

        this.zoom = 1;

        // Pan settings
        this.isDragging = false;

        this.dragStart = {
            x: 0,
            y: 0
        };

        this.cameraStart = {
            x: 0,
            y: 0
        };

        // Boundary settings
        this.boundaryPadding = 100;

        this.setup();
    }

    // Initialize camera controls
    setup() {

        this.fitMap();

        this.setupMouseControls();

        this.setupKeyboardControls();

        window.addEventListener('resize', () => {
            this.clampPosition();
        });

    }

    // Fit map to screen
    fitMap() {

        const screenWidth = this.app.screen.width;
        const screenHeight = this.app.screen.height;

        const mapWidth = this.map.texture.width;
        const mapHeight = this.map.texture.height;

        const scale = Math.min(
            screenWidth / mapWidth,
            screenHeight / mapHeight
        );

        this.zoom = Math.max(this.minZoom, scale);

        this.world.scale.set(this.zoom);

        this.world.position.set(
            screenWidth / 2,
            screenHeight / 2
        );

        this.clampPosition();

    }

    // Mouse controls
    setupMouseControls() {

    const canvas = this.app.canvas;
    const stage = this.app.stage;

    // Make the stage receive pointer events across the canvas.
    stage.eventMode = 'static';
    stage.hitArea = this.app.screen;

    // Zoom remains a native canvas event.
    canvas.addEventListener('wheel', (event) => {

        event.preventDefault();

        const rect = canvas.getBoundingClientRect();

        const screenX = event.clientX - rect.left;
        const screenY = event.clientY - rect.top;

        const factor = event.deltaY < 0 ? 1.1 : 0.9;

        this.zoomAt(screenX, screenY, factor);

    }, { passive: false });

    // Begin camera movement only when the stage receives
    // the pointer event. Token events will stop propagation.
    stage.on('pointerdown', (event) => {

        if (this.isInteractionBlocked) return;

        this.isDragging = true;

        this.dragStart.x = event.global.x;
        this.dragStart.y = event.global.y;

        this.cameraStart.x = this.world.position.x;
        this.cameraStart.y = this.world.position.y;

    });

    // Move the camera while dragging.
    stage.on('globalpointermove', (event) => {

        if (!this.isDragging) return;

        const dx = event.global.x - this.dragStart.x;
        const dy = event.global.y - this.dragStart.y;

        this.world.position.set(
            this.cameraStart.x + dx,
            this.cameraStart.y + dy
        );

        this.clampPosition();

    });

    // Stop camera movement.
    const stopDragging = () => {
        this.isDragging = false;
    };

    stage.on('pointerup', stopDragging);
    stage.on('pointerupoutside', stopDragging);
    }

    // Zoom toward cursor
    zoomAt(screenX, screenY, factor) {

        const oldZoom = this.zoom;

        const newZoom = Math.max(
            this.minZoom,
            Math.min(this.maxZoom, oldZoom * factor)
        );

        const worldX =
            (screenX - this.world.position.x) / oldZoom;

        const worldY =
            (screenY - this.world.position.y) / oldZoom;

        this.zoom = newZoom;

        this.world.scale.set(this.zoom);

        this.world.position.set(
            screenX - worldX * newZoom,
            screenY - worldY * newZoom
        );

        this.clampPosition();

    }

    // Prevent map from disappearing off screen
    clampPosition() {

        if (!this.map) return;

        const screenWidth = this.app.screen.width;
        const screenHeight = this.app.screen.height;

        const mapWidth = this.map.texture.width * this.zoom;
        const mapHeight = this.map.texture.height * this.zoom;

        const padding = this.boundaryPadding;

        const minX = screenWidth - mapWidth / 2 - padding;
        const maxX = mapWidth / 2 + padding;

        const minY = screenHeight - mapHeight / 2 - padding;
        const maxY = mapHeight / 2 + padding;

        this.world.position.x = Math.min(
            maxX,
            Math.max(minX, this.world.position.x)
        );

        this.world.position.y = Math.min(
            maxY,
            Math.max(minY, this.world.position.y)
        );

    }

    // Keyboard controls
    setupKeyboardControls() {

        window.addEventListener('keydown', (event) => {

            if (event.key === 'Home') {
                this.reset();
            }

        });

    }

    // Reset camera
    reset() {

        this.fitMap();

    }

}
