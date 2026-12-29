
export class RoleController {
    constructor() {
        this.role = 'overseer';
        this.currentUserId = 'local-player';
        this.listeners = [];
    }

    setRole(role) {
        if (!['player', 'overseer'].includes(role)) {
            throw new Error(`Invalid role: ${role}`);
        }

        if (this.role === role) return;

        this.role = role;

        this.listeners.forEach(callback => callback(role));
    }

    onRoleChanged(callback) {
        this.listeners.push(callback);
    }

    isOverseer() {
        return this.role === 'overseer';
    }

    canPlaceTokens() {
        return this.isOverseer();
    }

    canMoveToken(token) {
        if (this.isOverseer()) return true;
        return token.ownerId === this.currentUserId;
    }
}
