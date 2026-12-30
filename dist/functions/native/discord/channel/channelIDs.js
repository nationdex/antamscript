"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "channelIDs",
    description: "Returns all channel IDs in the client's channel cache",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Json,
    transpile(ctx) {
        return this.successJSON(ctx, {
            json: `Array.from(${this.code.reserved("client")}.channels.cache.keys())`,
        }, structure_1.ArgType.Json);
    },
});
//# sourceMappingURL=channelIDs.js.map