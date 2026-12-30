"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "deleteMessages",
    aliases: ["deleteMessage"],
    description: "Deletes a message",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "channel",
            description: "The channel containing the message",
            type: structure_1.ArgType.Channel,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "messages",
            description: "The messages to delete",
            type: structure_1.ArgType.Message,
            allow: [structure_1.ArgType.Message, structure_1.ArgType.Snowflake, structure_1.ArgType.String],
            required: true,
            rest: true,
            save: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findChannelByID", "fetchMessage"),
    async transpile(ctx, [channel, messages]) {
        const call = this.code.fn([
            this.code.reserved("context"),
            "f$findChannelByID",
            "f$fetchMessage",
            this.code.reserved("client"),
            channel.code,
            `${this.code.reserved("discord")}.channel`,
            `${messages.code} || []`,
        ], async (context, findChannelByID, fetchMessage, client, channelInput, currentChannel, targets) => {
            const resolvedChannel = channelInput
                ? findChannelByID(client, channelInput)
                : currentChannel;
            let count = 0;
            for (const target of targets) {
                const fetched = await fetchMessage(resolvedChannel, target);
                if (fetched) {
                    await fetched
                        .delete()
                        .then(() => count++)
                        .catch(() => { });
                }
            }
            return count;
        });
        return this.success(ctx, "void", `await ${call}`);
    },
});
//# sourceMappingURL=deleteMessages.js.map