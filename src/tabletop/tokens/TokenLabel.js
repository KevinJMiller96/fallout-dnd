
import * as PIXI from 'pixi.js';

export class TokenLabel {
    constructor(token, parent) {
        this.token = token;
        this.parent = parent;

        this.container = new PIXI.Container();

        this.label = new PIXI.Text({
            text: token.name,
            style: {
                fontFamily: 'Arial',
                fontSize: 14,
                fill: 0xffffff,
                fontWeight: 'bold',
                align: 'center',
                stroke: {
                    color: 0x000000,
                    width: 3
                }
            }
        });

        this.label.anchor.set(0.5);
        this.label.y = -token.height / 2 - 12;

        this.container.addChild(this.label);
        this.parent.addChild(this.container);
    }

    update(token, sprite) {
        this.token = token;

        this.container.position.set(sprite.x, sprite.y);

        this.label.text = token.name;
        this.label.y = -sprite.height / 2 - 12;
    }

    destroy() {
        this.container.destroy({ children: true });
    }
}
