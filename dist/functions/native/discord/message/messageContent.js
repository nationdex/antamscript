"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "messageContent",
    description: "Returns the original message content",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    args: [
        {
            name: "channel ID",
            rest: false,
            required: true,
            description: "The channel to get the message from",
            type: structure_1.ArgType.Channel,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.Snowflake],
            save: false,
        },
        {
            name: "message ID",
            description: "The message to get its content",
            rest: false,
            type: structure_1.ArgType.Message,
            required: true,
            allow: [structure_1.ArgType.Message, structure_1.ArgType.Snowflake],
            save: false,
        },
    ],
    importFunctions: [
        ...(0, imported_1.getDiscordImportedFunctions)("findMessageByID", "findChannel"),
        "predicateChannelByIDOrObj",
    ],
    transpile(ctx, [chnl, msg]) {
        const code = this.code.fn([
            "f$findMessageByID",
            "f$findChannel",
            "f$predicateChannelByIDOrObj",
            this.code.reserved("client"),
            `${chnl.code} || ${this.code.reserved("discord")}.channel`,
            msg.code,
            `${this.code.reserved("discord")}.message?.content ?? ""`,
        ], (findMessageByID, findChannel, predicate, client, channel, message, fallback) => findMessageByID(client, findChannel(client, (candidate) => predicate(candidate, channel)), message)?.content ?? fallback);
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=messageContent.js.map