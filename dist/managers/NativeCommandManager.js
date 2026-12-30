"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeCommandManager = void 0;
const BaseCommandManager_1 = require("./BaseCommandManager");
const EventsManager_1 = require("./EventsManager");
class NativeCommandManager extends BaseCommandManager_1.BaseCommandManager {
    handlerName = EventsManager_1.NativeEventName;
    constructor(client) {
        super(client);
    }
}
exports.NativeCommandManager = NativeCommandManager;
//# sourceMappingURL=NativeCommandManager.js.map