"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntamExtensionManager = void 0;
const node_events_1 = require("node:events");
class AntamExtensionManager extends node_events_1.EventEmitter {
    loaded = new Map();
    get size() {
        return this.loaded.size;
    }
    set(name, extension) {
        this.loaded.set(name, extension);
        return this;
    }
    get(name) {
        return this.loaded.get(name);
    }
    has(name) {
        return this.loaded.has(name);
    }
    delete(name) {
        return this.loaded.delete(name);
    }
    clear() {
        this.loaded.clear();
    }
    keys() {
        return this.loaded.keys();
    }
    values() {
        return this.loaded.values();
    }
    entries() {
        return this.loaded.entries();
    }
    forEach(callbackfn, thisArg) {
        this.loaded.forEach(callbackfn, thisArg);
    }
    [Symbol.iterator]() {
        return this.loaded[Symbol.iterator]();
    }
}
exports.AntamExtensionManager = AntamExtensionManager;
//# sourceMappingURL=AntamExtensionManager.js.map