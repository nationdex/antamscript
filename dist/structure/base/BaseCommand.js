"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCommand = void 0;
class BaseCommand {
    data;
    transpiled = null;
    constructor(data) {
        this.data = { ...data };
    }
    get name() {
        return (this.data.name ??
            this.data.path
                ?.split(/[\\/]/)
                .pop()
                ?.replace(/\.[^.]+$/, "") ??
            "");
    }
    get type() {
        return this.data.type;
    }
    setTranspiled(transpiled) {
        this.transpiled = transpiled;
    }
    setPath(path) {
        this.data.path = path;
    }
    validate() {
        if (typeof this.data.type !== "string" || this.data.type.length === 0) {
            throw new TypeError("Command type must be a non-empty event name.");
        }
        if (typeof this.data.code !== "string" || this.data.code.length === 0) {
            throw new TypeError(`Command "${this.name || "(unnamed)"}" must have non-empty code.`);
        }
    }
}
exports.BaseCommand = BaseCommand;
//# sourceMappingURL=BaseCommand.js.map