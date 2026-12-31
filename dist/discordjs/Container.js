"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.discordContainerFunctionsCode = exports.containerFunctions = void 0;
exports.getDiscordContainerMessageOptions = getDiscordContainerMessageOptions;
exports.hasDiscordContainerMessage = hasDiscordContainerMessage;
const discord_js_1 = require("discord.js");
const structure_1 = require("../structure");
function getDiscordContainerMessageOptions(container, content) {
    const resolvedContent = content ?? container?.content;
    return {
        flags: container?.silent
            ? discord_js_1.MessageFlags.SuppressNotifications
            : undefined,
        content: resolvedContent?.trim() ? resolvedContent : undefined,
        embeds: container?.embeds ?? [],
        components: container?.components?.length
            ? container.components
            : undefined,
    };
}
function hasDiscordContainerMessage(options) {
    return (!!options.content?.trim() ||
        !!options.embeds?.length ||
        !!options.components?.length);
}
exports.containerFunctions = {
    reset: ({ container }) => {
        container.content = "";
        container.embeds = [];
        container.components = [];
        container.deleteIn = undefined;
        container.edit = undefined;
        container.update = undefined;
        container.followUp = undefined;
        container.ephemeral = false;
        container.forceNewActionRow = false;
        container.channel = undefined;
        container.silent = false;
    },
    getOptions: ({ container, djs }, content) => {
        const flags = new Array();
        if (container.silent) {
            flags.push(djs.MessageFlags.SuppressNotifications);
        }
        if (container.ephemeral) {
            flags.push(djs.MessageFlags.Ephemeral);
        }
        const resolvedContent = content ?? container.content;
        return {
            flags: flags.length === 0 ? undefined : flags,
            content: resolvedContent?.trim() ? resolvedContent : undefined,
            embeds: container.embeds ?? [],
            components: container.components?.length
                ? container.components
                : undefined,
        };
    },
    isValidMessage: ({}, options) => {
        return (!!options.content?.trim() ||
            !!options.embeds?.length ||
            !!options.components?.length);
    },
    embed: ({ container, djs }, index) => {
        if (!container.embeds)
            container.embeds = [];
        return (container.embeds[index] ??= new djs.EmbedBuilder());
    },
    addActionRow: ({ container }) => {
        container.forceNewActionRow = true;
    },
    addButton: ({ container, djs }, label, customId, style, disabled) => {
        if (!label.trim() || label.length > 80) {
            throw new Error("Button labels must contain 1 to 80 characters.");
        }
        if (!customId || customId.length > 100) {
            throw new Error("Button custom IDs must contain 1 to 100 characters.");
        }
        let buttonStyle;
        if (typeof style === "string")
            switch (style?.toLowerCase() ?? "primary") {
                case "primary":
                    buttonStyle = djs.ButtonStyle.Primary;
                    break;
                case "secondary":
                    buttonStyle = djs.ButtonStyle.Secondary;
                    break;
                case "success":
                    buttonStyle = djs.ButtonStyle.Success;
                    break;
                case "danger":
                    buttonStyle = djs.ButtonStyle.Danger;
                    break;
                default:
                    throw new Error("Button style must be primary, secondary, success, or danger.");
            }
        else {
            buttonStyle = style ?? djs.ButtonStyle.Primary;
        }
        container.components ??= [];
        let row = container.components.at(-1);
        if (!row || row.components.length >= 5 || container.forceNewActionRow) {
            if (container.components.length >= 5) {
                if (container.forceNewActionRow &&
                    row &&
                    row.components.length < 5) {
                    throw new Error("A Discord message cannot contain more than 5 action rows.");
                }
                throw new Error("A Discord message cannot contain more than 25 buttons.");
            }
            row = new djs.ActionRowBuilder();
            container.components.push(row);
        }
        container.forceNewActionRow = false;
        row.addComponents(new djs.ButtonBuilder()
            .setLabel(label)
            .setCustomId(customId)
            .setStyle(buttonStyle)
            .setDisabled(disabled === true));
    },
    content: ({ container }, value) => {
        container.content = value || undefined;
        return container.content;
    },
    sendMessage: async ({ container, cfns, djs }, obj, content) => {
        if (content !== undefined) {
            container.content = content || undefined;
        }
        let res;
        const options = cfns.getOptions();
        if (!cfns.isValidMessage(options)) {
            cfns.reset();
            return null;
        }
        if (container.channel && container.channel.isTextBased()) {
            res = container.channel.send(options);
        }
        else if (obj instanceof djs.Message) {
            res = container.edit
                ? obj.edit(options)
                : obj.channel.send(options);
        }
        else if (obj instanceof djs.BaseInteraction) {
            if (obj.isRepliable()) {
                res = obj[(container.followUp
                    ? "followUp"
                    : obj.deferred || obj.replied
                        ? "editReply"
                        : container.update
                            ? "update"
                            : "reply")](options);
            }
            else {
                throw new TypeError("Interaction cannot be replied to.");
            }
        }
        else if (obj instanceof djs.BaseChannel && obj.isTextBased()) {
            res = obj.send(options);
        }
        else if (obj instanceof djs.User) {
            res = obj.send(options);
        }
        else if (obj &&
            typeof obj.send === "function" &&
            (typeof obj.isTextBased !==
                "function" ||
                obj.isTextBased())) {
            res = obj.send(options);
        }
        else {
            res = Promise.resolve(null);
        }
        const result = (await res);
        if (container.deleteIn && result instanceof djs.Message) {
            setTimeout(() => {
                result.delete().catch(() => { });
            }, container.deleteIn);
        }
        cfns.reset();
        return result;
    },
};
exports.discordContainerFunctionsCode = Object.entries(exports.containerFunctions)
    .map(([name, fn]) => {
    return fn
        .toString()
        .replace(/^(async\s*)?\(\s*\{[^}]*\}\s*(?:,\s*)?/, (_, asyncPrefix, comma) => `${asyncPrefix ?? ""}function discord$${name}(`)
        .replace(/^\(/, `function discord$${name}(`)
        .replace(/\)\s*=>/, ")")
        .replaceAll("djs.", structure_1.Code.module("discord.js") + ".")
        .replaceAll("cfns.", "discord$");
})
    .join("\n");
//# sourceMappingURL=Container.js.map