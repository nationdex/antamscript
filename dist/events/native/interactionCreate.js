"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const Container_1 = require("../../discordjs/Container");
const DiscordEventHandler_1 = require("../../discordjs/DiscordEventHandler");
const structure_1 = require("../../structure");
exports.default = new DiscordEventHandler_1.DiscordEventHandler({
    name: "interactionCreate",
    description: "Runs commands for buttons and other message components",
    intents: ["Guilds"],
    listener: async function (interaction) {
        if (!interaction.isMessageComponent())
            return;
        const rawName = interaction.customId;
        const args = interaction.isAnySelectMenu() ? interaction.values : [];
        const commands = this.commands.get("interactionCreate").filter((command) => {
            const allowBots = command.data.allowBots ?? this.options.allowBots ?? false;
            if (interaction.user.bot && !allowBots)
                return false;
            const ignoreCase = command.data.nameCaseInsensitive !== false;
            const name = ignoreCase ? rawName?.toLowerCase() : rawName;
            const commandName = ignoreCase ? command.name?.toLowerCase() : command.name;
            const aliases = ignoreCase
                ? command.data.aliases?.map((alias) => alias.toLowerCase())
                : command.data.aliases;
            return !command.name || commandName === name || !!aliases?.includes(name ?? "");
        });
        try {
            if (!interaction.deferred && !interaction.replied) {
                await interaction.deferUpdate();
            }
        }
        catch (error) {
            console.error(error);
            return;
        }
        for (const command of commands) {
            const ctx = new structure_1.Context({ scope: structure_1.Scope.globalScope() });
            const transpiled = command.transpiled;
            if (!transpiled) {
                console.error(`Command ${command.name} has not been transpiled. Skipping execution.`);
                continue;
            }
            try {
                const result = (await transpiled.run({
                    ctx,
                    client: this,
                    command,
                    discord: {
                        interaction,
                        message: interaction.message,
                        user: interaction.user,
                        guild: interaction.guild,
                        channel: interaction.channel,
                        args,
                    },
                }));
                const options = (0, Container_1.getDiscordContainerMessageOptions)(result.discordContainer, result.content);
                if ((0, Container_1.hasDiscordContainerMessage)(options)) {
                    await interaction.followUp(options);
                }
            }
            catch (error) {
                console.error(`Command "${command.name}" failed:`, error);
                await interaction
                    .followUp({
                    embeds: [
                        new discord_js_1.EmbedBuilder()
                            .setColor(0xf4889a)
                            .setDescription(error instanceof Error ? error.message : String(error))
                            .setTitle(`An error occurred while executing command "${command.name}"`),
                    ],
                })
                    .catch((replyError) => console.error(`Failed to send the error response for command "${command.name}":`, replyError));
            }
        }
    },
});
//# sourceMappingURL=interactionCreate.js.map