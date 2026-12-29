
import * as PIXI from 'pixi.js';
import { TokenLabel } from './TokenLabel.js';

export class TokenController {
    constructor(world, mapInfo, options = {}) {
        this.world = world;

        this.onTokenRendered = null;
        this.onTokensChanged = null;

        // Local persistence can be disabled later.
        this.useLocalCache = options.useLocalCache ?? true;
        this.storageKey = 'fallout-vtt-tokens';

        this.mapInfo = mapInfo;
        this.tokens = [];
        this.sprites = new Map();
        this.labels = new Map();

        // Non-player tokens: below Fog of War.
        this.container = new PIXI.Container();
        this.container.label = 'WorldTokens';
        this.world.addChild(this.container);

        // Player tokens: above Fog of War.
        this.playerContainer = new PIXI.Container();
        this.playerContainer.label = 'PlayerTokens';
        this.world.addChild(this.playerContainer);

        if (this.useLocalCache) {
            this.loadLocalCache();
        }

        this.renderActiveMap();
    }

    renameToken(tokenId, newName) {
        const token = this.tokens.find(t => t.id === tokenId);

        if (!token) return false;

        const trimmedName = newName.trim();

        if (!trimmedName) return false;

        token.name = trimmedName;

        const sprite = this.sprites.get(tokenId);
        const label = this.labels.get(tokenId);

        if (sprite && label) {
            label.update(token, sprite);
        }

        this.saveLocalCache();
        this.onTokensChanged?.();

        return true;
    }

    // Add a token to the local data collection.
    async addToken(tokenData) {
        const token = {
            id: tokenData.id ?? crypto.randomUUID(),
            databaseId: tokenData.databaseId ?? null,

            ownerId: tokenData.ownerId ?? null,
            tokenType: tokenData.tokenType ?? 'generic',

            shape: tokenData.shape ?? (
                tokenData.tokenType === 'player' ? 'circle' : 'image'
            ),

            color: tokenData.color ?? 0x2588E8,

            mapId: tokenData.mapId ?? this.mapInfo.id,
            name: tokenData.name ?? 'Token',
            imageUrl: tokenData.imageUrl,

            x: tokenData.x ?? 0,
            y: tokenData.y ?? 0,

            width: tokenData.width ?? 64,
            height: tokenData.height ?? 64,

            rotation: tokenData.rotation ?? 0
        };

        this.tokens.push(token);

        if (token.mapId === this.mapInfo.id) {
            await this.renderToken(token);
        }

        this.saveLocalCache();

        return token;
    }

    // Render one token into the appropriate layer.
    async renderToken(token) {
        try {
            let displayObject;

            // Player pieces: draw a circle.
            if (token.shape === 'circle') {
                displayObject = new PIXI.Graphics();

                displayObject
                    .circle(0, 0, token.width / 2)
                    .fill({ color: token.color })
                    .stroke({ color: 0xA9D7FF, width: 2 });
            }

            // All other tokens: load their image.
            else {
                if (!token.imageUrl) {
                    console.error(
                        `Token ${token.name} has no imageUrl.`
                    );
                    return;
                }

                const texture = await PIXI.Assets.load(token.imageUrl);

                // Check again in case the active map changed.
                if (token.mapId !== this.mapInfo.id) return;

                displayObject = new PIXI.Sprite(texture);
                displayObject.anchor.set(0.5);
                displayObject.width = token.width;
                displayObject.height = token.height;
            }

            if (token.mapId !== this.mapInfo.id) {
                displayObject.destroy();
                return;
            }

            displayObject.x = token.x - this.mapInfo.width / 2;
            displayObject.y = token.y - this.mapInfo.height / 2;
            displayObject.rotation = token.rotation;
            displayObject.eventMode = 'static';
            displayObject.cursor = 'pointer';

            // Choose the correct rendering layer.
            const isPlayerToken =
                token.tokenType === 'player' ||
                token.shape === 'circle';

            const targetLayer = isPlayerToken
                ? this.playerContainer
                : this.container;

            targetLayer.addChild(displayObject);
            this.sprites.set(token.id, displayObject);

            // Labels stay with their respective tokens.
            const label = new TokenLabel(token, targetLayer);
            this.labels.set(token.id, label);
            label.update(token, displayObject);

            this.onTokenRendered?.(token, displayObject);

        } catch (error) {
            console.error(
                `Failed to render token ${token.name}:`,
                error
            );
        }
    }

    async setActiveMap(mapInfo) {
        // Destroy existing sprites.
        for (const sprite of this.sprites.values()) {
            sprite.destroy();
        }

        // Destroy existing labels.
        for (const label of this.labels.values()) {
            label.destroy();
        }

        this.labels.clear();

        this.container.removeChildren();
        this.playerContainer.removeChildren();

        this.sprites.clear();

        this.mapInfo = mapInfo;

        await this.renderActiveMap();
    }

    async renderActiveMap() {
        const mapTokens = this.tokens.filter(
            token => token.mapId === this.mapInfo.id
        );

        for (const token of mapTokens) {
            await this.renderToken(token);
        }
    }

    removeToken(tokenId) {
        const sprite = this.sprites.get(tokenId);

        if (sprite) {
            // Remove from whichever layer owns it.
            sprite.parent?.removeChild(sprite);
            sprite.destroy();

            this.sprites.delete(tokenId);
        }

        const label = this.labels.get(tokenId);

        if (label) {
            label.destroy();
            this.labels.delete(tokenId);
        }

        this.tokens = this.tokens.filter(
            token => token.id !== tokenId
        );

        this.saveLocalCache();
        this.onTokensChanged?.();
    }

    saveLocalCache() {
        if (!this.useLocalCache) return;

        localStorage.setItem(
            this.storageKey,
            JSON.stringify(this.tokens)
        );
    }

    loadLocalCache() {
        const savedTokens = localStorage.getItem(this.storageKey);

        if (!savedTokens) return;

        try {
            this.tokens = JSON.parse(savedTokens).map(token => ({
                ...token,
                shape: token.shape ?? (
                    token.tokenType === 'player' ? 'circle' : 'image'
                ),
                color: token.color ?? 0x2588E8
            }));

        } catch (error) {
            console.error('Failed to load saved tokens:', error);
            this.tokens = [];
        }
    }

    destroy() {
        this.container.destroy({ children: true });
        this.playerContainer.destroy({ children: true });

        this.sprites.clear();
        this.tokens = [];

        for (const label of this.labels.values()) {
            label.destroy();
        }

        this.labels.clear();
    }
}
