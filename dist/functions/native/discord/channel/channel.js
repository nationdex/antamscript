"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "channel",
    description: "Returns the channel's obj",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Channel,
    brackets: false,
    args: [
        {
            name: "channel ID",
            description: "The channel ID to get the channel",
            rest: false,
            type: structure_1.ArgType.Snowflake,
            allow: structure_1.AllowedArgTypePreset.Snowflake,
            required: true,
            save: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findChannelByID"),
    transpile(ctx, [chnl]) {
        return this.success(ctx, structure_1.ArgType.Channel, `(f$findChannelByID(${this.code.reserved("client")}, ${chnl.code} ?? ${this.code.reserved("discord")}.channel) ?? null)`);
    },
});
//# sourceMappingURL=channel.js.map