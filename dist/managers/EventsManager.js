"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsManager = exports.NativeEventName = void 0;
const readdir_1 = __importDefault(require("../utils/readdir"));
const list_1 = __importDefault(require("../events/list"));
exports.NativeEventName = "AntamScriptNative";
class EventsManager {
    client;
    static Loaded = {};
    events = new Map();
    constructor(client) {
        this.client = client;
    }
    register(name, event) {
        EventsManager.Loaded[name] ??= {};
        EventsManager.Loaded[name][event.name] = event;
    }
    static loadNative() {
        this.Loaded[exports.NativeEventName] = Object.fromEntries(list_1.default.map((event) => [event.name, event]));
    }
    load(name, ...events) {
        for (const eventType of events.flat()) {
            EventsManager.Loaded[name] ??= {};
            const event = EventsManager.Loaded[name][eventType];
            if (!event)
                throw new Error(`Event ${name} => ${eventType} is not supported.`);
            if (this.events.get(name)?.has(eventType))
                continue;
            this.events.get(name)?.set(eventType, event);
            if (!this.events.has(name))
                this.events.set(name, new Map([[eventType, event]]));
            event.register(this.client);
        }
    }
    static load(name, path) {
        this.Loaded[name] = {};
        for (const file of (0, readdir_1.default)(path).filter((x) => x.endsWith(".js") || (x.endsWith(".ts") && !x.endsWith(".d.ts")))) {
            const req = require(file).default;
            this.Loaded[name][req.name] = req;
        }
    }
    static toJSON(name) {
        return Object.values(this.Loaded[name]).map((x) => ({ ...x.data }));
    }
    has(handler, type) {
        return this.events.get(handler)?.has(type) ?? false;
    }
}
exports.EventsManager = EventsManager;
//# sourceMappingURL=EventsManager.js.map