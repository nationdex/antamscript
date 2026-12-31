"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "randomChannelID",
    description: "Returns a random cached channel ID, optionally limited to a guild",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "guild ID",
            description: "The guild to choose a channel from",
            type: structure_1.ArgType.Guild,
            allow: [structure_1.ArgType.Guild, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [guild]) {
        const code = this.code.fn([this.code.reserved("client"), `${guild.code}`], (client, target) => {
            const resolved = typeof target === "string"
                ? client.guilds.cache.get(target)
                : target;
            const channel = resolved
                ? resolved.channels.cache.random()
                : client.channels.cache.random();
            return channel?.id ?? null;
        });
        return this.success(ctx, structure_1.ArgType.Snowflake, code);
    },
});
//# sourceMappingURL=randomChannelID.js.map