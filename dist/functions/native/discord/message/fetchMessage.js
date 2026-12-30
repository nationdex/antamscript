"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "fetchMessage",
    description: "Fetches a message from a channel",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Message,
    brackets: true,
    args: [
        {
            name: "channel",
            description: "The channel containing the message",
            type: structure_1.ArgType.Channel,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
        {
            name: "message",
            description: "The message to fetch",
            type: structure_1.ArgType.Message,
            allow: [structure_1.ArgType.Message, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findChannelByID", "fetchMessage"),
    async transpile(ctx, [channel, message]) {
        const call = this.code.fn([
            this.code.reserved("context"),
            "f$findChannelByID",
            "f$fetchMessage",
            this.code.reserved("client"),
            channel.code,
            `${this.code.reserved("discord")}.channel`,
            `${message.code} ?? ${this.code.reserved("discord")}.message`,
        ], async (context, findChannelByID, fetchMessage, client, channelInput, currentChannel, target) => {
            const resolvedChannel = channelInput
                ? findChannelByID(client, channelInput)
                : currentChannel;
            const fetched = await fetchMessage(resolvedChannel, target);
            if (!fetched)
                return context.customError("Unable to resolve a message in that channel");
            return fetched;
        });
        return this.success(ctx, structure_1.ArgType.Message, `await ${call}`);
    },
});
//# sourceMappingURL=fetchMessage.js.map