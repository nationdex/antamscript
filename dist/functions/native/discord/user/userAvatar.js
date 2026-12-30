"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "userAvatar",
    description: "Returns a cached user's Discord avatar",
    type: structure_1.FunctionType.Getter,
    output: [structure_1.ArgType.URL, structure_1.ArgType.String],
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
        {
            name: "size",
            description: "The size of the avatar",
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            save: false,
            rest: false,
            required: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findUserByID"),
    transpile(ctx, [user, size]) {
        const code = this.code.fn([
            "f$findUserByID",
            this.code.reserved("client"),
            `${user.code} || ${this.code.reserved("discord")}.message.author`,
            `${size.code} || 1024`,
        ], (findUserByID, client, target, size) => {
            const avatarURL = (target ? findUserByID(client, target) : null)?.avatarURL({ size });
            return avatarURL ? new URL(avatarURL) : "";
        });
        return this.success(ctx, [structure_1.ArgType.URL, structure_1.ArgType.String], code);
    },
});
//# sourceMappingURL=userAvatar.js.map