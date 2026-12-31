"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "sendMessage",
    aliases: ["channelSendMessage"],
    description: "Sends a message to a channel",
    type: structure_1.FunctionType.Getter,
    output: [structure_1.ArgType.Message, structure_1.ArgType.Snowflake, "void"],
    brackets: true,
    args: [
        {
            name: "channel ID",
            description: "The channel to send this message to",
            required: true,
            type: structure_1.ArgType.Channel,
            rest: false,
            save: false,
            allow: [structure_1.ArgType.Channel, structure_1.ArgType.Snowflake],
        },
        {
            name: "content",
            description: "The content for the message",
            type: structure_1.ArgType.String,
            rest: false,
            save: false,
            allow: structure_1.AllowedArgTypePreset.String,
        },
        {
            name: "return message ID",
            description: "Whether to return the message id of the newly sent message",
            rest: false,
            type: structure_1.ArgType.Boolean,
            allow: structure_1.AllowedArgTypePreset.Boolean,
            save: false,
        },
    ],
    importFunctions: (0, imported_1.getDiscordImportedFunctions)("findChannelByID", "sendMessage"),
    async transpile(ctx, [chnlID, content, returnMessageID]) {
        ctx.flagDiscordContainerFunctions();
        const call = this.code.fn([
            this.code.reserved("context"),
            "f$sendMessage",
            "f$findChannelByID",
            this.code.reserved("client"),
            chnlID.code,
            content.code,
            returnMessageID.code,
        ], (context, sendMessage, findChannelByID, client, channel, messageContent, shouldReturnMessageID) => {
            const resolvedChannel = typeof channel === "string"
                ? findChannelByID(client, channel)
                : (channel ?? null);
            return sendMessage(context, resolvedChannel, messageContent, shouldReturnMessageID);
        });
        const code = `await ${call}`;
        return this.success(ctx, [structure_1.ArgType.Message, structure_1.ArgType.Snowflake, "void"], code);
    },
});
//# sourceMappingURL=sendMessage.js.map