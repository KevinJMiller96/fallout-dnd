
export class TokenInspectorController {
    constructor(app, tokenController, interactionController, roleController) {
        this.app = app;
        this.tokenController = tokenController;
        this.interactionController = interactionController;
        this.roleController = roleController;

        this.selectedToken = null;

        this.createPanel();

        this.interactionController.onSelectionChanged = (token) => {
            this.selectedToken = token;
            this.updatePanel();
        };

        this.roleController.onRoleChanged(() => {
            this.updatePanel();
        });
    }

    createPanel() {
        this.panel = document.createElement('div');

        this.panel.style.cssText = `
            position: absolute;
            bottom: 16px;
            left: 16px;
            z-index: 100;
            display: none;
            flex-direction: column;
            gap: 10px;
            width: 220px;
            padding: 12px;
            background: #222;
            color: white;
            border: 1px solid #555;
            border-radius: 6px;
            font-family: sans-serif;
        `;

        const title = document.createElement('strong');
        title.textContent = 'Token Inspector';

        this.nameInput = document.createElement('input');
        this.nameInput.type = 'text';
        this.nameInput.placeholder = 'Token name';

        this.renameButton = document.createElement('button');
        this.renameButton.textContent = 'Rename Token';
        this.renameButton.addEventListener('click', () => {
            this.renameSelectedToken();
        });

        this.deleteButton = document.createElement('button');
        this.deleteButton.textContent = 'Delete Token';

        this.deleteButton.style.cssText = `
            background: #8b2222;
            color: white;
            border: 1px solid #aa4444;
            padding: 6px;
            cursor: pointer;
        `;

        this.deleteButton.addEventListener('click', () => {
            this.deleteSelectedToken();
        });

        this.panel.append(
            title,
            this.nameInput,
            this.renameButton,
            this.deleteButton
        );

        this.app.canvas.parentElement.appendChild(this.panel);
    }

    updatePanel() {
        const canManage =
            this.roleController.isOverseer() &&
            this.selectedToken !== null;

        this.panel.style.display = canManage ? 'flex' : 'none';

        if (canManage) {
            this.nameInput.value = this.selectedToken.name;
        }
    }

    renameSelectedToken() {
        if (!this.selectedToken) return;
        if (!this.roleController.isOverseer()) return;

        const tokenId = this.selectedToken.id;

        const success = this.tokenController.renameToken(
            tokenId,
            this.nameInput.value
        );

        if (success) {
            this.selectedToken = this.tokenController.tokens.find(
                token => token.id === tokenId
            );

            this.updatePanel();
        }
    }

    deleteSelectedToken() {
        if (!this.selectedToken) return;
        if (!this.roleController.isOverseer()) return;

        const confirmed = window.confirm(
            `Delete "${this.selectedToken.name}"?`
        );

        if (!confirmed) return;

        const tokenId = this.selectedToken.id;

        this.interactionController.clearSelection();
        this.tokenController.removeToken(tokenId);

        this.selectedToken = null;
        this.updatePanel();
    }

    destroy() {
        this.panel.remove();
    }
}
