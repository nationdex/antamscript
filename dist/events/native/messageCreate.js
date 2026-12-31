"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const DiscordEventHandler_1 = require("../../discordjs/DiscordEventHandler");
const Container_1 = require("../../discordjs/Container");
const structure_1 = require("../../structure");
exports.default = new DiscordEventHandler_1.DiscordEventHandler({
    name: "messageCreate",
    description: "Matches configured prefixes and executes matching message commands",
    intents: ["GuildMessages", "MessageContent"],
    listener: async function (message) {
        const prefix = await this.getPrefix(message);
        const args = message.content
            .trim()
            .slice(prefix?.length ?? 0)
            .trim()
            .split(/ +/g);
        const rawName = prefix ? args.shift() : args[0];
        const commands = this.commands.get("messageCreate").filter((cmd) => {
            const allowBots = cmd.data.allowBots ?? this.options.allowBots ?? false;
            if (message.author.bot && !allowBots)
                return false;
            const ignoreCase = cmd.data.nameCaseInsensitive !== false;
            const name = ignoreCase ? rawName?.toLowerCase() : rawName;
            const cmdName = ignoreCase ? cmd.name?.toLowerCase() : cmd.name;
            const aliases = ignoreCase
                ? cmd.data.aliases?.map((x) => x.toLowerCase())
                : cmd.data.aliases;
            // Allow always execute commands
            return (!cmd.name ||
                // Check if it matches the command name or one of aliases
                ((cmdName === name || !!aliases?.includes(name)) && !!prefix));
        });
        for (const command of commands) {
            const ctx = new structure_1.Context({
                scope: structure_1.Scope.globalScope(),
            });
            const transpiled = command.transpiled;
            if (!transpiled) {
                console.error(`Command ${command.name} has not been transpiled. Skipping execution.`);
                continue;
            }
            try {
                const result = (await transpiled.run({
                    ctx: ctx,
                    client: this,
                    command: command,
                    discord: {
                        message,
                        user: message.author,
                        guild: message.guild || undefined,
                        channel: message.channel,
                        args: args,
                    },
                }));
                const options = (0, Container_1.getDiscordContainerMessageOptions)(result.discordContainer, result.content);
                if ((0, Container_1.hasDiscordContainerMessage)(options)) {
                    const channel = result.discordContainer?.channel ?? message.channel;
                    if (!channel.isSendable()) {
                        throw new Error("Command response channel is not sendable.");
                    }
                    await channel.send(options);
                }
            }
            catch (error) {
                console.error(`Command "${command.name}" failed:`, error);
                if (message.channel.isSendable()) {
                    message.channel
                        .send({
                        embeds: [
                            new discord_js_1.EmbedBuilder()
                                .setColor(0xf4889a)
                                .setDescription(error instanceof Error
                                ? error.message
                                : String(error))
                                .setTitle(`An error occurred while executing command "${command.name}"`),
                        ],
                    })
                        .catch((replyError) => console.error(`Failed to send the error response for command "${command.name}":`, replyError));
                }
            }
        }
    },
});
//# sourceMappingURL=messageCreate.js.map