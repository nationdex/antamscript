"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntamExtension = exports.AntamExtensionEventHandler = void 0;
const DiscordEventHandler_1 = require("../../discordjs/DiscordEventHandler");
class AntamExtensionEventHandler {
    data;
    constructor(data) {
        this.data = data;
    }
    get name() {
        return this.data.name;
    }
    register(client) {
        client.extensions.on(this.name, this.data.listener.bind(client));
    }
}
exports.AntamExtensionEventHandler = AntamExtensionEventHandler;
class AntamExtension {
    name = "AntamExtension";
    description = "";
    version = "1.0.0";
    functions = [];
    nativeFunctions = [];
    events = [];
    static CreateEventHandler(event) {
        return new AntamExtensionEventHandler(event);
    }
    static CreateDiscordEventHandler(event) {
        return new DiscordEventHandler_1.DiscordEventHandler(event);
    }
    init(_client) { }
    async load(client) {
        if (this.functions.length) {
            await client.functions.add(...this.functions);
        }
        if (this.nativeFunctions.length) {
            client.functions.addNative(...this.nativeFunctions);
        }
        for (const event of this.events) {
            if (typeof event === "string") {
                client.events.load(this.name, event);
            }
            else if (event instanceof AntamExtensionEventHandler) {
                event.register(client);
            }
            else {
                client.events.register(this.name, event);
                client.events.load(this.name, event.name);
            }
        }
        await this.init(client);
    }
}
exports.AntamExtension = AntamExtension;
//# sourceMappingURL=AntamExtension.js.map