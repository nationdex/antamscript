"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "channelID",
    description: "Returns the channel's id",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The channel name to get the channel",
            rest: false,
            type: structure_1.ArgType.Channel,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.String],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...(0, imported_1.getDiscordImportedFunctions)("findChannel"),
        "predicateChannelByNameOrObj",
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn([
            "f$findChannel",
            "f$predicateChannelByNameOrObj",
            this.code.reserved("client"),
            `${name.code} ?? ${this.code.reserved("discord")}.channel`,
        ], (f, predicate, client, chnl) => {
            return (f(client, (channel) => predicate(channel, chnl))?.id ?? null);
        });
        return this.success(ctx, structure_1.ArgType.Snowflake, code);
    },
});
//# sourceMappingURL=channelID.js.map