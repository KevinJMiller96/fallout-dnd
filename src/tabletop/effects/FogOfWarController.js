
import * as PIXI from 'pixi.js';

export class FogOfWarController {
constructor(world, roleController, renderer) {
    this.world = world;
    this.roleController = roleController;
    this.renderer = renderer;



        this.container = new PIXI.Container();
        this.container.label = 'FogOfWar';

        this.tokenController = null;
        this.visionRadius = 250;

        this.world.addChild(this.container);

        // Black fog layer.
        this.graphics = new PIXI.Graphics();
        this.container.addChild(this.graphics);

        this.visionMaskSprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
        this.visionMaskSprite.label = 'VisionMask';
        this.visionMaskSprite.anchor.set(0.5);

        this.world.addChild(this.visionMaskSprite);

        this.container.setMask({
            mask: this.visionMaskSprite,
            channel: 'red',
            inverse: true
        });

        this.mapInfo = null;
        this.mapSprite = null;

        this.roleController.onRoleChanged(() => {
            this.refresh();
        });
    }

    setMap(mapInfo, mapSprite) {
        this.mapInfo = mapInfo;
        this.mapSprite = mapSprite;
        this.refresh();
    }

    setTokenController(tokenController) {
        this.tokenController = tokenController;
        this.refresh();
    }

    
refresh() {
    if (!this.mapInfo || !this.mapSprite) return;

    this.graphics.clear();

    if (this.roleController.isOverseer()) {
        this.container.visible = false;
        return;
    }

    this.container.visible = true;

    const width = this.mapInfo.width;
    const height = this.mapInfo.height;

    this.graphics
        .rect(-width / 2, -height / 2, width, height)
        .fill({ color: 0x000000, alpha: 1 });

 

const canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = height;

const context = canvas.getContext('2d');
const imageData = context.createImageData(width, height);
const pixels = imageData.data;

// Initialize the entire mask as black and fully opaque.
for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 0;
    pixels[i + 1] = 0;
    pixels[i + 2] = 0;
    pixels[i + 3] = 255;
}

if (this.tokenController) {
    const playerTokens = this.tokenController.tokens.filter(token =>
        token.mapId === this.mapInfo.id &&
        (token.tokenType === 'player' || token.shape === 'circle')
    );

    const radius = this.visionRadius;
    const innerRadius = radius * 0.7;

    for (const token of playerTokens) {
        const centerX = token.x;
        const centerY = token.y;

        const minX = Math.max(0, Math.floor(centerX - radius));
        const maxX = Math.min(width - 1, Math.ceil(centerX + radius));

        const minY = Math.max(0, Math.floor(centerY - radius));
        const maxY = Math.min(height - 1, Math.ceil(centerY + radius));

        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                const dx = x - centerX;
                const dy = y - centerY;

                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > radius) continue;

                // Fully clear center, gradually fading outward.
                let visibility = 255;

                if (distance > innerRadius) {
                    visibility = Math.round(
                        255 * (radius - distance) /
                        (radius - innerRadius)
                    );
                }

                const index = (y * width + x) * 4;

                // Keep the strongest visibility from any player.
                const currentVisibility = pixels[index];

                if (visibility > currentVisibility) {
                    pixels[index] = visibility;
                    pixels[index + 1] = visibility;
                    pixels[index + 2] = visibility;
                }
            }
        }
    }
}

context.putImageData(imageData, 0, 0);

// Create the new Pixi texture.
const texture = PIXI.Texture.from(canvas);

const oldTexture = this.visionMaskSprite.texture;
this.visionMaskSprite.texture = texture;

if (oldTexture !== PIXI.Texture.EMPTY) {
    oldTexture.destroy(true);
}

this.visionMaskSprite.position.set(0, 0);
this.visionMaskSprite.width = width;
this.visionMaskSprite.height = height;

}

destroy() {
    this.visionMaskSprite.destroy();
    this.container.destroy({ children: true });
}
}
