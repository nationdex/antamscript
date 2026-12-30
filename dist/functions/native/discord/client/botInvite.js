"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "botInvite",
    description: "Returns an invite URL for the bot with bot and application command scopes",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.URL,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.URL, `new URL(${this.code.reserved("client")}.generateInvite({ scopes: ["bot", "applications.commands"] }))`);
    },
});
//# sourceMappingURL=botInvite.js.map