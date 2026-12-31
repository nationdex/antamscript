"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportedDiscordFunctions = void 0;
exports.getDiscordImportedFunctions = getDiscordImportedFunctions;
exports.ImportedDiscordFunctions = {
    deferInteraction: async (ctx, interaction) => {
        if (!interaction)
            return ctx.customError("$defer requires an interaction.");
        if (interaction.deferred || interaction.replied)
            return;
        await interaction.deferReply(ctx.ephemeral ? { flags: "Ephemeral" } : undefined);
    },
    deferInteractionUpdate: async (ctx, interaction) => {
        if (!interaction)
            return ctx.customError("$deferUpdate requires an interaction.");
        if (!("deferUpdate" in interaction)) {
            return ctx.customError("$deferUpdate can only be used with a message component.");
        }
        if (interaction.deferred || interaction.replied)
            return;
        await interaction.deferUpdate();
    },
    interactionReply: async (ctx, interaction, content, returnMessageID) => {
        if (!interaction)
            return ctx.customError("$interactionReply requires an interaction.");
        const replyOptions = ctx.ephemeral
            ? { content, flags: "Ephemeral" }
            : { content };
        const message = interaction.deferred
            ? await interaction.editReply(content)
            : interaction.replied
                ? await interaction.followUp(replyOptions)
                : await interaction.reply({ ...replyOptions, fetchReply: true });
        return returnMessageID ? message.id : null;
    },
    interactionFollowUp: async (ctx, interaction, content, returnMessageID) => {
        if (!interaction)
            return ctx.customError("$interactionFollowUp requires an interaction.");
        const container = (ctx.discordContainer ??= {});
        container.followUp = true;
        container.ephemeral = ctx.ephemeral;
        container.content = content || ctx.content || undefined;
        // @ts-expect-error injected by transpilation when container functions are enabled
        const send = discord$sendMessage;
        const message = await send(interaction, container.content);
        if (message)
            ctx.interactionResponseSent = true;
        return returnMessageID ? (message?.id ?? null) : null;
    },
    interactionUpdate: async (ctx, interaction, content) => {
        if (!interaction)
            return ctx.customError("$interactionUpdate requires an interaction.");
        if (!interaction.isMessageComponent()) {
            return ctx.customError("$interactionUpdate can only be used with a message component.");
        }
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(content);
        }
        else if ("update" in interaction) {
            await interaction.update({ content });
        }
        else {
            return ctx.customError("$interactionUpdate is unavailable for this component interaction.");
        }
    },
    findChannelByID: (client, idOrChannel) => {
        if (!idOrChannel)
            return null;
        return (client.channels.cache.get(typeof idOrChannel === "string" ? idOrChannel : idOrChannel.id) || null);
    },
    findUserByID: (client, idOrUser) => {
        return (client.users.cache.get(typeof idOrUser === "string" ? idOrUser : idOrUser.id) || null);
    },
    findGuildByID: (client, idOrGuild) => {
        return (client.guilds.cache.get(typeof idOrGuild === "string" ? idOrGuild : idOrGuild.id) || null);
    },
    findMessageByID: (client, channel, idOrMessage) => {
        return channel && channel.isTextBased()
            ? channel.messages.cache.get(typeof idOrMessage === "string"
                ? idOrMessage
                : idOrMessage.id) || null
            : null;
    },
    fetchMessage: async (channel, idOrMessage) => {
        if (!idOrMessage)
            return null;
        if (typeof idOrMessage !== "string")
            return idOrMessage;
        if (!channel?.isTextBased() || !("messages" in channel))
            return null;
        return channel.messages.fetch(idOrMessage);
    },
    findChannel: (client, predicate) => {
        return client.channels.cache.find(predicate) || null;
    },
    findUser: (client, predicate) => {
        return client.users.cache.find(predicate) || null;
    },
    findGuild: (client, predicate) => {
        return client.guilds.cache.find(predicate) || null;
    },
    resolveUser: (client, value) => {
        if (!value)
            return null;
        if (typeof value === "string") {
            const normalized = value
                .trim()
                .replace(/^<@!?(\d+)>$/, "$1")
                .replace(/^@/, "");
            if (!normalized)
                return null;
            const byId = client.users.cache.get(normalized);
            if (byId)
                return byId;
            const lowered = normalized.toLowerCase();
            return (client.users.cache.find((user) => user.username.toLowerCase() === lowered ||
                user.globalName?.toLowerCase() === lowered ||
                user.tag.toLowerCase() === lowered) ?? null);
        }
        return "user" in value ? value.user : value;
    },
    snowflake: (client, snowflake, parseAs) => {
        switch (parseAs) {
            case "channel":
                return client.channels.cache.get(snowflake) || null;
            case "user":
                return client.users.cache.get(snowflake) || null;
            case "guild":
                return client.guilds.cache.get(snowflake) || null;
            default:
                return null;
        }
    },
    sendMessage: async (ctx, channel, content, returnMessageID = false) => {
        if (!channel)
            return ctx.customError("Channel not found");
        if ("isTextBased" in channel &&
            typeof channel.isTextBased === "function" &&
            !channel.isTextBased()) {
            return ctx.customError("Channel is not text-based");
        }
        // @ts-expect-error will be defined at transpilation
        const fn = discord$sendMessage;
        return fn(channel, content).then((message) => {
            if (returnMessageID) {
                return message?.id ?? undefined;
            }
            return undefined;
        });
    },
};
function getDiscordImportedFunctions(...names) {
    const functions = [];
    for (const name of names) {
        if (name in exports.ImportedDiscordFunctions) {
            functions.push([name, exports.ImportedDiscordFunctions[name]]);
        }
    }
    return functions;
}
//# sourceMappingURL=imported.js.map