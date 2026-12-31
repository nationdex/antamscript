"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "guildChannelIDs",
    description: "Returns channel IDs from a guild's cache, or the current guild when omitted",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Json,
    brackets: false,
    args: [
        {
            name: "guild ID",
            description: "The guild whose cached channel IDs to return",
            type: structure_1.ArgType.Guild,
            allow: [structure_1.ArgType.Guild, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [guild]) {
        const code = this.code.fn([
            this.code.reserved("client"),
            `${guild.code} || ${this.code.reserved("discord")}.guild`,
        ], (client, target) => {
            const resolved = typeof target === "string"
                ? client.guilds.cache.get(target)
                : target;
            return resolved
                ? Array.from(resolved.channels.cache.keys())
                : [];
        });
        return this.successJSON(ctx, { json: code }, structure_1.ArgType.Json);
    },
});
//# sourceMappingURL=guildChannelIDs.js.map