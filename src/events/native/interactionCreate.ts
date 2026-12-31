import { EmbedBuilder } from "discord.js";
import {
    getDiscordContainerMessageOptions,
    hasDiscordContainerMessage,
} from "../../discordjs/Container";
import { DiscordEventHandler } from "../../discordjs/DiscordEventHandler";
import { Context, Scope } from "../../structure";

export default new DiscordEventHandler({
    name: "interactionCreate",
    description: "Runs slash commands and handles message components",
    intents: ["Guilds"],

    listener: async function (interaction) {
        if (
            typeof interaction.isChatInputCommand === "function" &&
            interaction.isChatInputCommand()
        ) {
            const command = this.applicationCommands.get(
                interaction.commandName,
            );
            if (!command) return;

            const ctx = new Context({ scope: Scope.globalScope() });
            try {
                const transpiled =
                    command.transpiled ??
                    (await (command.transpiledPromise ??
                        Promise.resolve(null)));
                if (!transpiled) return;
                const result = (await transpiled.run({
                    ctx,
                    client: this,
                    command: null,
                    discord: {
                        interaction,
                        user: interaction.user,
                        guild: interaction.guild,
                        channel: interaction.channel,
                        args: [],
                    },
                })) as Context;
                const options = getDiscordContainerMessageOptions(
                    result.discordContainer,
                    result.content,
                );
                const { flags: _flags, ...messageOptions } = options;
                if (
                    !result.interactionResponseSent &&
                    hasDiscordContainerMessage(options)
                ) {
                    if (interaction.deferred) {
                        await interaction.editReply(messageOptions);
                    } else if (interaction.replied) {
                        await interaction.followUp({
                            ...messageOptions,
                            ...(result.ephemeral
                                ? { flags: "Ephemeral" as const }
                                : {}),
                        });
                    } else {
                        await interaction.reply({
                            ...messageOptions,
                            ...(result.ephemeral
                                ? { flags: "Ephemeral" as const }
                                : {}),
                        });
                    }
                } else if (
                    !result.interactionResponseSent &&
                    !interaction.deferred &&
                    !interaction.replied
                ) {
                    await interaction.deferReply(
                        result.ephemeral ? { flags: "Ephemeral" } : undefined,
                    );
                }
            } catch (error) {
                console.error(
                    `Application command "${interaction.commandName}" failed:`,
                    error,
                );
                const message =
                    error instanceof Error ? error.message : String(error);
                try {
                    if (interaction.deferred) {
                        await interaction.editReply(
                            `An error occurred: ${message}`,
                        );
                    } else if (interaction.replied) {
                        await interaction.followUp(
                            `An error occurred: ${message}`,
                        );
                    } else {
                        await interaction.reply({
                            content: `An error occurred: ${message}`,
                            ...(ctx.ephemeral
                                ? { flags: "Ephemeral" as const }
                                : {}),
                        });
                    }
                } catch (responseError) {
                    console.error(
                        `Failed to respond to application command "${interaction.commandName}":`,
                        responseError,
                    );
                }
            }
            return;
        }

        if (interaction.isMessageComponent()) {
            const customId = interaction.customId;
            const args = interaction.isAnySelectMenu()
                ? interaction.values
                : [];
            const commands = this.commands
                .get("interactionCreate")
                .filter((command) => {
                    const commandName = command.data.name;

                    return commandName ? customId === commandName : true;
                });

            for (const command of commands) {
                const ctx = new Context({ scope: Scope.globalScope() });
                const transpiled = command.transpiled;
                if (!transpiled) {
                    console.error(
                        `Command ${command.name} has not been transpiled. Skipping execution.`,
                    );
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
                    })) as Context;
                    const options = getDiscordContainerMessageOptions(
                        result.discordContainer,
                        result.content,
                    );

                    if (
                        !result.interactionResponseSent &&
                        hasDiscordContainerMessage(options)
                    ) {
                        const { flags: _flags, ...messageOptions } = options;
                        await interaction.followUp({
                            ...messageOptions,
                            ...(result.ephemeral
                                ? { flags: "Ephemeral" as const }
                                : {}),
                        });
                    }
                } catch (error) {
                    console.error(`Command "${command.name}" failed:`, error);
                    await interaction
                        .followUp({
                            embeds: [
                                new EmbedBuilder()
                                    .setColor(0xf4889a)
                                    .setDescription(
                                        error instanceof Error
                                            ? error.message
                                            : String(error),
                                    )
                                    .setTitle(
                                        `An error occurred while executing command "${command.name}"`,
                                    ),
                            ],
                        })
                        .catch((replyError) =>
                            console.error(
                                `Failed to send the error response for command "${command.name}":`,
                                replyError,
                            ),
                        );
                }
            }
        }
    },
});
