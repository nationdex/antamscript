"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Context = void 0;
const Scope_1 = require("./Scope");
const AntamError_1 = require("../antam/AntamError");
class Context {
    scope;
    #returned;
    content = "";
    ephemeral = false;
    interactionResponseSent = false;
    discordContainer;
    // public discordContainer = new Container(this);
    discordContainerFunctions = false;
    constructor(data) {
        this.scope = data.scope == "global" ? Scope_1.Scope.globalScope() : data.scope;
    }
    flagDiscordContainerFunctions() {
        this.discordContainerFunctions = true;
        return this;
    }
    return(value) {
        this.#returned = value;
        return this;
    }
    returned() {
        return this.#returned;
    }
    error(type, ...args) {
        throw new AntamError_1.AntamError(null, type, ...args);
    }
    customError(err) {
        if (typeof err === "string") {
            throw new AntamError_1.AntamError(null, AntamError_1.ErrorType.Custom, err);
        }
        throw err;
    }
    clone() {
        return new Context({
            scope: this.scope.clone(),
        })
            .setEphemeral(this.ephemeral)
            .setInteractionResponseSent(this.interactionResponseSent);
    }
    setEphemeral(ephemeral) {
        this.ephemeral = ephemeral;
        return this;
    }
    setInteractionResponseSent(sent) {
        this.interactionResponseSent = sent;
        return this;
    }
    toJSON() {
        return {
            scope: this.scope.toJSON(),
            content: this.content,
        };
    }
}
exports.Context = Context;
//# sourceMappingURL=Context.js.map