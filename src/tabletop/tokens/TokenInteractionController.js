
import * as PIXI from 'pixi.js';

export class TokenInteractionController {
    constructor(app, world, tokenController, roleController) {
        this.app = app;
        this.world = world;
        this.tokenController = tokenController;
        this.roleController = roleController;

        this.selectedToken = null;
        this.selectedSprite = null;

        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };

        this.selectionContainer = new PIXI.Container();
        this.world.addChild(this.selectionContainer);

        this.selectionGraphic = new PIXI.Graphics();
        this.selectionContainer.addChild(this.selectionGraphic);

        // Register interaction for existing and future tokens.
        this.tokenController.onTokenRendered = (token, sprite) => {
            this.bindToken(token, sprite);
        };

        this.bindExistingTokens();

        this.app.stage.on(
            'globalpointermove',
            this.handlePointerMove,
            this
        );

        this.app.stage.on(
            'pointerup',
            this.handlePointerUp,
            this
        );

        this.app.stage.on(
            'pointerupoutside',
            this.handlePointerUp,
            this
        );
    }

    bindExistingTokens() {
        for (const token of this.tokenController.tokens) {
            const sprite = this.tokenController.sprites.get(token.id);

            if (sprite) {
                this.bindToken(token, sprite);
            }
        }
    }

    bindToken(token, sprite) {
        sprite.eventMode = 'static';
        sprite.cursor = 'pointer';

        sprite.on('pointerdown', (event) => {
            this.handleTokenPointerDown(event, token, sprite);
        });
    }

    handleTokenPointerDown(event, token, sprite) {
        // Prevent camera pan from starting.
        event.stopPropagation();

        if (!this.roleController.canMoveToken(token)) {
            console.log('You do not have permission to move this token.');
            return;
        }   

        this.selectToken(token, sprite);

        this.isDragging = true;

        const pointer = this.world.toLocal(event.global);

        this.dragOffset.x = sprite.x - pointer.x;
        this.dragOffset.y = sprite.y - pointer.y;
    }

    handlePointerMove(event) {
        if (!this.isDragging || !this.selectedToken) return;

        const pointer = this.world.toLocal(event.global);

        const worldX = pointer.x + this.dragOffset.x;
        const worldY = pointer.y + this.dragOffset.y;

        this.selectedSprite.position.set(worldX, worldY);

        const mapInfo = this.tokenController.mapInfo;

        this.selectedToken.x = worldX + mapInfo.width / 2;
        this.selectedToken.y = worldY + mapInfo.height / 2;

        this.onTokenMoved?.();

        this.drawSelection();

        this.tokenController.labels
            .get(this.selectedToken.id)
            ?.update(this.selectedToken, this.selectedSprite);      
    }

    handlePointerUp() {
        if (!this.isDragging) return;

        this.isDragging = false;

        this.tokenController.saveLocalCache();
    }

    selectToken(token, sprite) {
        this.selectedToken = token;
        this.selectedSprite = sprite;

        this.drawSelection();

        this.onSelectionChanged?.(token);
    }

    clearSelection() {
        this.selectedToken = null;
        this.selectedSprite = null;
        this.isDragging = false;

        this.selectionGraphic.clear();
        this.onSelectionChanged?.(null);
    }

    drawSelection() {
        if (!this.selectedSprite) return;

        const sprite = this.selectedSprite;

        const width = sprite.width + 8;
        const height = sprite.height + 8;

        this.selectionGraphic.clear();

        this.selectionGraphic
            .rect(
                sprite.x - width / 2,
                sprite.y - height / 2,
                width,
                height
            )
            .stroke({
                color: 0x00ff88,
                width: 2
            });
    }

    destroy() {
        this.app.stage.off(
            'globalpointermove',
            this.handlePointerMove,
            this
        );

        this.app.stage.off(
            'pointerup',
            this.handlePointerUp,
            this
        );

        this.app.stage.off(
            'pointerupoutside',
            this.handlePointerUp,
            this
        );

        for (const sprite of this.tokenController.sprites.values()) {
            sprite.removeAllListeners('pointerdown');
        }

        this.selectionContainer.destroy({ children: true });

        this.clearSelection();
    }
}
