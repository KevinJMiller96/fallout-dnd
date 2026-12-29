

export class TokenLibrary {
    constructor() {
        this.definitions = new Map();
    }

    
    register(token) {
        this.definitions.set(token.id, token);
    }

    get(id) {
        return this.definitions.get(id);
    }

    getAll() {
        return Array.from(this.definitions.values());
    }
}
