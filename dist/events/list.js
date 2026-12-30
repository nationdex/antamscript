"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const clientReady_1 = __importDefault(require("./native/clientReady"));
const interactionCreate_1 = __importDefault(require("./native/interactionCreate"));
const messageCreate_1 = __importDefault(require("./native/messageCreate"));
const nativeEvents = [clientReady_1.default, interactionCreate_1.default, messageCreate_1.default];
exports.default = nativeEvents;
//# sourceMappingURL=list.js.map