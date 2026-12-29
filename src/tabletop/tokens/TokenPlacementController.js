
export class TokenPlacementController {
    constructor(app, world, camera, tokenController, tokenLibrary, roleController) {
        this.app = app;
        this.world = world;
        this.camera = camera;
        this.tokenController = tokenController;
        this.tokenLibrary = tokenLibrary;
        this.roleController = roleController;

        this.isPlacementMode = false;
        this.selectedDefinition = null;

        this.createToolbar();

        this.app.stage.on(
            'pointerdown',
            this.handleMapClick,
            this
        );

        window.addEventListener('keydown', this.handleKeyDown);
    }

    createToolbar() {
        const toolbar = document.createElement('div');

        toolbar.style.cssText = `
            position: absolute;
            top: 16px;
            left: 16px;
            z-index: 100;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px;
            background: #222;
            color: white;
            border: 1px solid #555;
            border-radius: 6px;
            font-family: sans-serif;
        `;

        // Role selector (development only).
        this.roleSelect = document.createElement('select');

        this.roleSelect.innerHTML = `
            <option value="overseer">Overseer</option>
            <option value="player">Player</option>
        `;

        this.roleSelect.value = this.roleController.role;

        this.roleSelect.addEventListener('change', () => {
            this.roleController.setRole(this.roleSelect.value);
            this.updateToolbar();
        });

        // Token selector.
        this.tokenSelect = document.createElement('select');

        for (const token of this.tokenLibrary.getAll()) {
            const option = document.createElement('option');

            option.value = token.id;
            option.textContent = token.name;

            this.tokenSelect.appendChild(option);
        }

        this.tokenSelect.addEventListener('change', () => {
            this.selectedDefinition = this.tokenLibrary.get(
                this.tokenSelect.value
            );
        });

        this.selectedDefinition = this.tokenLibrary.get(
            this.tokenSelect.value
        );

        // Placement button.
        this.addButton = document.createElement('button');
        this.addButton.textContent = 'Add Token';

        this.addButton.addEventListener('click', () => {
            this.togglePlacementMode();
        });

        // Status text.
        this.status = document.createElement('span');

        this.status.style.fontSize = '12px';
        this.status.textContent = 'Ready';

        toolbar.appendChild(this.roleSelect);
        toolbar.appendChild(this.tokenSelect);
        toolbar.appendChild(this.addButton);
        toolbar.appendChild(this.status);

        this.app.canvas.parentElement.appendChild(toolbar);

        this.toolbar = toolbar;

        this.updateToolbar();
    }

    togglePlacementMode() {
        if (!this.roleController.canPlaceTokens()) return;

        this.isPlacementMode = !this.isPlacementMode;

        // Prevent the camera from panning while placing.
        this.camera.isInteractionBlocked = this.isPlacementMode;

        this.updateToolbar();
    }

    async handleMapClick(event) {
        if (!this.isPlacementMode) return;
        if (!this.roleController.canPlaceTokens()) return;

        // Ignore right-clicks.
        if (event.button !== 0) return;

        event.stopPropagation();

        const pointer = this.world.toLocal(event.global);
        const mapInfo = this.tokenController.mapInfo;

        // Convert centered world coordinates into map coordinates.
        const x = pointer.x + mapInfo.width / 2;
        const y = pointer.y + mapInfo.height / 2;

        // Keep tokens inside the map.
        if (
            x < 0 || x > mapInfo.width ||
            y < 0 || y > mapInfo.height
        ) {
            return;
        }

        if (!this.selectedDefinition) return;

        const definition = this.selectedDefinition;

        await this.tokenController.addToken({
            mapId: mapInfo.id,
            name: definition.name,
            imageUrl: definition.imageUrl,

            shape: definition.shape,
            color: definition.color,

            width: definition.width,
            height: definition.height,

            x,
            y,

            ownerId: null,
            tokenType: definition.id
        });

        // Stay in placement mode so multiple tokens can be placed.
    }

    handleKeyDown = (event) => {
        if (event.key === 'Escape') {
            this.cancelPlacement();
        }
    };

    cancelPlacement() {
        this.isPlacementMode = false;
        this.camera.isInteractionBlocked = false;

        this.updateToolbar();
    }

    updateToolbar() {
        const isOverseer = this.roleController.isOverseer();

        this.addButton.disabled = !isOverseer;

        this.addButton.textContent = this.isPlacementMode
            ? 'Cancel Placement'
            : 'Add Token';

        this.status.textContent = !isOverseer
            ? 'Player Mode'
            : this.isPlacementMode
                ? 'Click map to place'
                : 'Ready';

        this.addButton.style.opacity = isOverseer ? '1' : '0.5';
    }

    destroy() {
        this.cancelPlacement();

        this.app.stage.off(
            'pointerdown',
            this.handleMapClick,
            this
        );

        window.removeEventListener('keydown', this.handleKeyDown);

        this.toolbar.remove();
    }
}
