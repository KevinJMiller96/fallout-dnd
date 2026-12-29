export class ScreenManager {
    constructor(root) {
        this.root = root;
        this.currentScreen = null;
    }

    show(screen) {
        if (this.currentScreen) {
            this.currentScreen.destroy();
        }

        this.currentScreen = screen;
        this.root.replaceChildren(screen.element);
    }
}