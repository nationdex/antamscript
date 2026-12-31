"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "channelName",
    description: "Returns the channel name",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    args: [
        {
            name: "channel",
            description: "The channel ID",
            rest: false,
            type: structure_1.ArgType.Channel,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...(0, imported_1.getDiscordImportedFunctions)("findChannel"),
        "predicateChannelByIDOrObj",
    ],
    transpile(ctx, [chnl]) {
        const code = this.code.fn([
            "f$findChannel",
            "f$predicateChannelByIDOrObj",
            this.code.reserved("client"),
            `${chnl.code} || ${this.code.reserved("discord")}.channel`,
        ], (findChannel, predicate, client, channel) => findChannel(client, (candidate) => predicate(candidate, channel))?.name ?? null);
        return this.success(ctx, structure_1.ArgType.Snowflake, code);
    },
});
//# sourceMappingURL=channelName.js.map