"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "username",
    description: "Returns a cached user's username",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    args: [
        {
            name: "user ID",
            description: "The user ID, or the current message author when omitted",
            type: structure_1.ArgType.User,
            allow: [structure_1.ArgType.User, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findUserByID"),
    transpile(ctx, [user]) {
        const code = this.code.fn([
            "f$findUserByID",
            this.code.reserved("client"),
            `${user.code} || ${this.code.reserved("discord")}.message.author`,
        ], (findUserByID, client, target) => (target ? findUserByID(client, target) : null)?.username ?? "");
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=username.js.map