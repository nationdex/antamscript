"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "mentionedUserCount",
    aliases: ["mentionedUsersCount"],
    description: "Returns the mentioned user count",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, `${this.code.reserved("discord")}.message?.mentions.users.size ?? 0`);
    },
});
//# sourceMappingURL=mentionedUserCount.js.map