import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import * as DiscordJS from "discord.js";
import { Transpiler } from "../src/core/Transpiler";
import {
  AntamClient,
  AntamExtension,
  Context,
  FileReader,
  FunctionManager,
  Scope,
} from "../src/index";
import { GlobalImportedFunctions } from "../src/functions/imported";

describe("AntamClient", () => {
  it("exposes application commands through the client", () => {
    const client = new AntamClient({ intents: [], prefixes: [] });
    assert.equal(client.applicationCommands.client, client);
    assert.equal(client.applicationCommands.count, 0);
    client.destroy();
  });

  it("executes slash commands and exposes slash options", async () => {
    const client = new AntamClient({
      events: ["interactionCreate"],
      intents: ["Guilds"],
    });
    await client.applicationCommands.add({
      data: {
        name: "greet",
        description: "Greets a user",
        options: [
          {
            name: "user",
            description: "User to greet",
            type: 6,
            required: true,
          },
        ],
      },
      code: "Hello, $option[user]!",
    });

    const listener = client.listeners("interactionCreate")[0] as (
      interaction: DiscordJS.Interaction,
    ) => Promise<void>;
    let reply: unknown;
    const user = { id: "123", toString: () => "<@123>" };
    await listener({
      isChatInputCommand: () => true,
      isMessageComponent: () => false,
      commandName: "greet",
      user,
      guild: null,
      channel: null,
      deferred: false,
      replied: false,
      options: {
        get: (name: string) => name === "user"
          ? { value: "123", user }
          : null,
      },
      deferReply: async () => undefined,
      reply: async (value: unknown) => {
        reply = value;
      },
      editReply: async (value: unknown) => {
        reply = value;
      },
    } as unknown as DiscordJS.Interaction);

    assert.equal(client.applicationCommands.count, 1);
    assert.equal(reply, "Hello, <@123>!");
    client.destroy();
  });

  it("supports deferred ephemeral replies and interaction follow-ups", async () => {
    const client = new AntamClient({
      events: ["interactionCreate"],
      intents: ["Guilds"],
    });
    client.applicationCommands.add({
      data: { name: "work", description: "Runs work" },
      code: "$ephemeral$defer$let[id;$interactionReply[Processing;true]]Initial reply message ID: $get[id]$interactionFollowUp",
    });

    const calls: [string, unknown?][] = [];
    const interaction = {
      isChatInputCommand: () => true,
      isMessageComponent: () => false,
      commandName: "work",
      user: { bot: false },
      guild: null,
      channel: null,
      deferred: false,
      replied: false,
      deferReply: async (options?: unknown) => {
        calls.push(["deferReply", options]);
        interaction.deferred = true;
      },
      editReply: async (content: unknown) => {
        calls.push(["editReply", content]);
        return { id: "reply-id" };
      },
      followUp: async (options: unknown) => {
        calls.push(["followUp", options]);
        return { id: "follow-up-id" };
      },
      isRepliable: () => true,
    };
    Object.setPrototypeOf(interaction, DiscordJS.BaseInteraction.prototype);
    const listener = client.listeners("interactionCreate")[0] as (
      interaction: DiscordJS.Interaction,
    ) => Promise<void>;

    await listener(interaction as unknown as DiscordJS.Interaction);

    assert.deepEqual(calls, [
      ["deferReply", { flags: DiscordJS.MessageFlags.Ephemeral }],
      ["editReply", "Processing"],
      [
        "followUp",
        {
          content: "Initial reply message ID: reply-id",
          flags: [DiscordJS.MessageFlags.Ephemeral],
          embeds: [],
          components: undefined,
        },
      ],
    ]);
    client.destroy();
  });

  it("defers component updates and edits the interaction message", async () => {
    const client = new AntamClient({
      events: ["interactionCreate"],
      intents: ["Guilds"],
    });
    await client.commands.add({
      type: "interactionCreate",
      name: "update",
      code: "$deferUpdate$interactionUpdate[Updated]",
    });
    const calls: string[] = [];
    const interaction = {
      isMessageComponent: () => true,
      isAnySelectMenu: () => false,
      customId: "update",
      user: { bot: false },
      message: {},
      guild: null,
      channel: null,
      deferred: false,
      replied: false,
      deferUpdate: async () => {
        calls.push("deferUpdate");
        interaction.deferred = true;
      },
      editReply: async (content: string) => {
        calls.push(`editReply:${content}`);
      },
    };
    const listener = client.listeners("interactionCreate")[0] as (
      interaction: DiscordJS.Interaction,
    ) => Promise<void>;

    await listener(interaction as unknown as DiscordJS.Interaction);

    assert.deepEqual(calls, ["deferUpdate", "editReply:Updated"]);
    client.destroy();
  });

  it("registers and emits custom extension events", async () => {
    const client = new AntamClient({ intents: [], prefixes: [] });
    const received: string[] = [];
    const extension = new (class extends AntamExtension {
      public override name = "TestEventExtension";
      public override events = [
        AntamExtension.CreateEventHandler({
          name: "testEvent",
          description: "Test extension event",
          listener(value: string) {
            received.push(value);
          },
        }),
      ];
    })();

    await extension.load(client);
    client.extensions.emit("testEvent", "emitted");

    assert.deepEqual(received, ["emitted"]);
    client.destroy();
  });

  it("creates a bot instance and registers the requested native event listener", async () => {
    const client = new AntamClient({
      events: ["clientReady", "interactionCreate", "messageCreate"],
      intents: ["Guilds", "GuildMessages"],
      prefixes: ["$add[5;10]"],
    });
    assert.equal(client.events.has("AntamScriptNative", "clientReady"), true);
    assert.equal(client.events.has("AntamScriptNative", "interactionCreate"), true);
    assert.equal(client.events.has("AntamScriptNative", "messageCreate"), true);
    assert.equal(client.listenerCount("clientReady"), 1);
    assert.equal(client.listenerCount("interactionCreate"), 1);
    assert.equal(client.listenerCount("messageCreate"), 1);
    assert.equal(client.commands.count, 0);

    let updated = false;
    client.commands.on("update", () => {
      updated = true;
    });
    const updatedCommand = new Promise<void>((resolve) => {
      client.commands.once("update", resolve);
    });
    client.commands.add({
      type: "clientReady",
      name: "test-command",
      code: "$log[ready]",
    });
    await updatedCommand;

    assert.equal(updated, true);
    assert.equal(client.commands.count, 1);
    assert.equal(client.commands.get("clientReady")[0]?.name, "test-command");
    client.destroy();
  });

  it("sends embed containers from message and component commands", async () => {
    const messageClient = new AntamClient({
      events: ["messageCreate"],
      intents: ["Guilds", "GuildMessages"],
      prefixes: ["!"],
    });
    const sentMessages: Record<string, unknown>[] = [];
    const channel = {
      isDMBased: () => false,
      isSendable: () => true,
      send: async (options: Record<string, unknown>) => {
        sentMessages.push(options);
      },
    } as unknown as DiscordJS.Channel;
    await messageClient.commands.add({
      type: "messageCreate",
      name: "embed",
      code: "$title[Message embed]$addButton[click-message;Click;success]",
    });

    const messageListener = messageClient.listeners("messageCreate")[0] as (
      message: DiscordJS.Message,
    ) => Promise<void>;
    await messageListener({
      content: "!embed",
      author: { bot: false },
      guild: null,
      channel,
    } as unknown as DiscordJS.Message);

    assert.equal(sentMessages.length, 1);
    const sentEmbed = (sentMessages[0]?.embeds as DiscordJS.EmbedBuilder[] | undefined)?.[0];
    assert.equal(sentEmbed?.data.title, "Message embed");
    const sentButton = (
      sentMessages[0]?.components as DiscordJS.ActionRowBuilder<DiscordJS.ButtonBuilder>[] | undefined
    )?.[0]?.components[0];
    assert.equal(sentButton?.data.custom_id, "click-message");
    assert.equal(sentButton?.data.style, DiscordJS.ButtonStyle.Success);
    messageClient.destroy();

    const interactionClient = new AntamClient({
      events: ["interactionCreate"],
      intents: ["Guilds"],
    });
    const replies: Record<string, unknown>[] = [];
    let acknowledged = false;
    await interactionClient.commands.add({
      type: "interactionCreate",
      name: "test-button",
      code: "$title[Button embed]$addButton[click-interaction;Click;danger]",
    });
    const interactionListener = interactionClient.listeners("interactionCreate")[0] as (
      interaction: DiscordJS.Interaction,
    ) => Promise<void>;

    await interactionListener({
      customId: "test-button",
      user: { bot: false },
      message: {},
      guild: null,
      channel: null,
      isMessageComponent: () => true,
      isAnySelectMenu: () => false,
      deferUpdate: async () => {
        acknowledged = true;
      },
      followUp: async (options: Record<string, unknown>) => {
        replies.push(options);
      },
    } as unknown as DiscordJS.Interaction);

    assert.equal(acknowledged, true);
    assert.equal(replies.length, 1);
    const buttonEmbed = (replies[0]?.embeds as DiscordJS.EmbedBuilder[] | undefined)?.[0];
    assert.equal(buttonEmbed?.data.title, "Button embed");
    const interactionButton = (
      replies[0]?.components as DiscordJS.ActionRowBuilder<DiscordJS.ButtonBuilder>[] | undefined
    )?.[0]?.components[0];
    assert.equal(interactionButton?.data.custom_id, "click-interaction");
    assert.equal(interactionButton?.data.style, DiscordJS.ButtonStyle.Danger);

    await interactionListener({
      isMessageComponent: () => false,
    } as unknown as DiscordJS.Interaction);
    assert.equal(replies.length, 1);

    await interactionClient.commands.add({
      type: "interactionCreate",
      name: "test-menu",
      code: "$message[0]",
    });
    const menuReplies: Record<string, unknown>[] = [];
    await interactionListener({
      customId: "test-menu",
      user: { bot: false },
      message: {},
      guild: null,
      channel: null,
      values: ["selected"],
      isMessageComponent: () => true,
      isAnySelectMenu: () => true,
      deferUpdate: async () => {},
      followUp: async (options: Record<string, unknown>) => {
        menuReplies.push(options);
      },
    } as unknown as DiscordJS.Interaction);
    assert.equal(menuReplies[0]?.content, "selected");
    interactionClient.destroy();
  });

  it("waits for prefix initialization before matching messages", async () => {
    const client = new AntamClient({
      intents: ["Guilds"],
      prefixes: ["$add[2;3]"],
    });
    const message = {
      content: "5 ping",
      author: {},
      guild: null,
      channel: { isDMBased: () => true },
    } as import("discord.js").Message;

    assert.equal(await client.getPrefix(message), "5");
    client.destroy();
  });

  it("shares the client and command with transpiled code and trims top-level content", async () => {
    FunctionManager.loadNative();
    const client = {
      ws: { ping: 20202 },
    } as AntamClient;
    const command = null;
    const result = await Transpiler.transpile("\n$ping", {
      terminator: "$ctx.content",
    });

    assert.equal(
      await result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        client,
        command,
      }),
      "20202",
    );

    const nested = await Transpiler.transpile("$add[$ping;2]", {
      terminator: "$ctx.content",
    });
    assert.equal(
      await nested.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        client,
        command: null,
      }),
      "20204",
    );
  });

  it("returns bot IDs as Snowflake values", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile("$botID", {
      terminator: "$ctx.content",
    });

    assert.equal(
      await result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        client: { user: { id: "12345678901234567" } } as AntamClient,
      }),
      "12345678901234567",
    );
  });

  it("returns all message arguments or a zero-based indexed argument", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile("$message|$message[1]", {
      terminator: "$ctx.content",
    });

    assert.equal(
      await result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        discord: {
          args: ["hello", "world"],
        },
      }),
      "hello world|world",
    );
  });

  it("waits for the sendMessage helper before completing", async () => {
    FunctionManager.loadNative();
    const channelID = "12345678901234567";
    const sentPayloads: Record<string, unknown>[] = [];
    let sendFinished = false;
    const channel = {
      id: channelID,
      isTextBased: () => true,
      send: async (options: Record<string, unknown>) => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        sendFinished = true;
        sentPayloads.push(options);
        return { id: "99988877766655544" };
      },
    } as unknown as import("discord.js").Channel;
    const client = {
      channels: {
        cache: new DiscordJS.Collection([[channelID, channel]]),
      },
    } as AntamClient;

    const omitted = await Transpiler.transpile(`$sendMessage[${channelID};hello]`, {
      terminator: "$ctx.content",
    });
    assert.equal(
      await omitted.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "",
    );
    assert.equal(sendFinished, true);
    assert.equal(sentPayloads[0]?.content, "hello");

    const returned = await Transpiler.transpile(`$channelSendMessage[${channelID};world;true]`, {
      terminator: "$ctx.content",
    });
    assert.equal(
      await returned.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "99988877766655544",
    );
    assert.equal(sentPayloads[1]?.content, "world");

    const withEmbed = await Transpiler.transpile(
      `$title[Embed Title]$addButton[send-click;Send;secondary] $sendMessage[${channelID};with embed]`,
      { terminator: "$ctx.content" },
    );
    assert.equal(
      await withEmbed.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "",
    );
    assert.equal(sentPayloads[2]?.content, "with embed");
    assert.equal(sentPayloads[2]?.embeds?.length, 1);
    assert.equal(sentPayloads[2]?.embeds?.[0]?.data?.title, "Embed Title");
    const sendButton = (
      sentPayloads[2]?.components as DiscordJS.ActionRowBuilder<DiscordJS.ButtonBuilder>[] | undefined
    )?.[0]?.components[0];
    assert.equal(sendButton?.data.custom_id, "send-click");
    assert.equal(sendButton?.data.style, DiscordJS.ButtonStyle.Secondary);

    const embedOnly = await Transpiler.transpile(`$title[Only Embed] $sendMessage[${channelID}]`, {
      terminator: "$ctx.content",
    });
    assert.equal(
      await embedOnly.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "",
    );
    assert.equal(sentPayloads[3]?.content, undefined);
    assert.equal(sentPayloads[3]?.embeds?.length, 1);
    assert.equal(sentPayloads[3]?.embeds?.[0]?.data?.title, "Only Embed");

    const buttonOnly = await Transpiler.transpile(
      `$addButton[only-button;Only button] $sendMessage[${channelID}]`,
      { terminator: "$ctx.content" },
    );
    assert.equal(
      await buttonOnly.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "",
    );
    assert.equal(sentPayloads[4]?.content, undefined);
    const onlyButton = (
      sentPayloads[4]?.components as DiscordJS.ActionRowBuilder<DiscordJS.ButtonBuilder>[] | undefined
    )?.[0]?.components[0];
    assert.equal(onlyButton?.data.custom_id, "only-button");

    const nonTextChannelID = "22345678901234567";
    const nonTextChannel = {
      id: nonTextChannelID,
      isTextBased: () => false,
    } as unknown as import("discord.js").Channel;
    client.channels.cache.set(nonTextChannelID, nonTextChannel);

    const nonText = await Transpiler.transpile(`$sendMessage[${nonTextChannelID};nope]`, {
      terminator: "$ctx.content",
    });
    await assert.rejects(
      () => nonText.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      { message: /Channel is not text-based/ },
    );
  });

  it("fetches and mutates Discord messages through native functions", async () => {
    FunctionManager.loadNative();
    const channelID = "12345678901234567";
    const messageID = "23456789012345678";
    const calls: string[] = [];
    const message = {
      id: messageID,
      edit: async (content: string) => {
        calls.push(`edit:${content}`);
        return message;
      },
      delete: async () => {
        calls.push("delete");
        return message;
      },
      react: async (emoji: string) => {
        calls.push(`react:${emoji}`);
      },
    } as import("discord.js").Message;
    const channel = {
      id: channelID,
      isTextBased: () => true,
      messages: {
        fetch: async (id: string) => {
          assert.equal(id, messageID);
          calls.push("fetch");
          return message;
        },
      },
    } as import("discord.js").Channel;
    const client = {
      channels: {
        cache: new DiscordJS.Collection([[channelID, channel]]),
      },
    } as AntamClient;
    const discord = { channel, message };
    const ctx = new Context({ scope: Scope.globalScope() });

    for (const code of [
      `$fetchMessage[${channelID};${messageID}]`,
      `$editMessage[;${messageID};updated]`,
      "$deleteMessage[]",
      `$addReaction[${channelID};${messageID};👍]`,
    ]) {
      const result = await Transpiler.transpile(code, { terminator: "$ctx.content" });
      await result.run({ ctx, client, discord });
    }

    assert.deepEqual(calls, ["fetch", "fetch", "edit:updated", "delete", "fetch", "react:👍"]);
  });

  it("resolves user names, cached IDs, and bot invite URLs", async () => {
    FunctionManager.loadNative();
    const userID = "34567890123456789";
    const guildID = "45678901234567890";
    const channelID = "56789012345678901";
    const otherChannelID = "67890123456789012";
    const user = {
      id: userID,
      username: "alice",
      tag: "alice#1234",
    } as import("discord.js").User;
    const channel = { id: channelID } as import("discord.js").Channel;
    const otherChannel = { id: otherChannelID } as import("discord.js").Channel;
    const guild = {
      id: guildID,
      channels: {
        cache: new DiscordJS.Collection([[channelID, channel]]),
      },
    } as import("discord.js").Guild;
    const client = {
      users: { cache: new DiscordJS.Collection([[userID, user]]) },
      guilds: { cache: new DiscordJS.Collection([[guildID, guild]]) },
      channels: {
        cache: new DiscordJS.Collection([
          [channelID, channel],
          [otherChannelID, otherChannel],
        ]),
      },
      generateInvite: (options: { scopes: readonly string[] }) => {
        assert.deepEqual(options.scopes, ["bot", "applications.commands"]);
        return "https://discord.com/oauth2/authorize?client_id=bot";
      },
    } as AntamClient;
    const discord = { message: { author: user }, user, guild, channel };
    const run = async (code: string) => {
      const result = await Transpiler.transpile(code, { terminator: "$ctx.content" });
      return result.run({ ctx: new Context({ scope: Scope.globalScope() }), client, discord });
    };

    assert.equal(await run(`$username[${userID}]`), "alice");
    assert.equal(await run(`$usertag[${userID}]`), "alice#1234");
    assert.equal(await run("$username"), "alice");
    assert.equal(await run("$usertag"), "alice#1234");
    assert.equal(await run("$userTag"), "alice#1234");
    assert.equal(await run("$randomUserId"), userID);
    assert.equal(await run("$randomuserId"), userID);
    assert.equal(await run("$randomGuildId"), guildID);
    assert.equal(await run("$randomGuildid"), guildID);
    assert.equal(await run(`$randomChannelId[${guildID}]`), channelID);
    assert.deepEqual(JSON.parse(String(await run("$channelIds"))), [channelID, otherChannelID]);
    assert.deepEqual(JSON.parse(String(await run(`$guildChannelIds[${guildID}]`))), [channelID]);
    assert.deepEqual(JSON.parse(String(await run("$guildChannelIds"))), [channelID]);
    assert.equal(await run("$botInvite"), "https://discord.com/oauth2/authorize?client_id=bot");
  });

  it("evaluates runtime AntamScript strings through Transpiler data", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile("$eval[$message]", {
      terminator: "$ctx.content",
    });
    const ctx = new Context({ scope: Scope.globalScope() });

    assert.equal(
      await result.run({
        ctx,
        discord: { args: ["$add[2;3]"] },
      }),
      "5",
    );
  });

  it("preserves embed changes made by runtime AntamScript evaluation", async () => {
    FunctionManager.loadNative();
    const ctx = new Context({ scope: Scope.globalScope() });

    await GlobalImportedFunctions.eval(
      "$image[https://example.com/image.png]",
      { ctx, transpiler: Transpiler },
      false,
    );

    assert.equal(
      ctx.discordContainer?.embeds?.[0]?.toJSON().image?.url,
      "https://example.com/image.png",
    );
  });

  it("preserves transpilation errors without redundant eval context", async () => {
    FunctionManager.loadNative();
    const data = {
      ctx: new Context({ scope: Scope.globalScope() }),
      transpiler: Transpiler,
    };

    await assert.rejects(
      GlobalImportedFunctions.eval("$missingFunction[]", data, false),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /^AntamScript parsing failed:/);
        assert.match(error.message, /Unknown function/);
        return true;
      },
    );
  });

  it("preserves execution errors without redundant eval context", async () => {
    FunctionManager.loadNative();
    const data = {
      ctx: new Context({ scope: Scope.globalScope() }),
      transpiler: Transpiler,
    };

    await assert.rejects(
      GlobalImportedFunctions.eval('$jsEval[throw new Error("boom")]', data, false),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /^AntamScript execution failed:/);
        assert.ok(error.cause instanceof Error);
        assert.match(error.cause.message, /boom/);
        return true;
      },
    );
  });

  it("keeps serialized eval errors concise", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile("$eval[$message]", {
      terminator: "$ctx.content",
    });

    await assert.rejects(
      result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        discord: { args: ["$missingFunction[]"] },
      }),
      /AntamScript parsing failed:.*Unknown function/,
    );

    await assert.rejects(
      result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        discord: { args: ["$image[balls]"] },
      }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /^AntamScript transpilation failed:/);
        assert.match(error.message, /Invalid argument.*URL/);
        assert.equal(error.message.match(/AntamScript .* failed:/g)?.length, 1);
        return true;
      },
    );

    await assert.rejects(
      result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
        discord: { args: ['$jsEval[throw new Error("boom")]'] },
      }),
      /AntamScript execution failed:.*boom/,
    );
  });

  it("reports parser and transpiler failures with source locations", async () => {
    FunctionManager.loadNative();

    await assert.rejects(
      Transpiler.transpile("$missingFunction\n$add[1;2"),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /AntamScript parsing failed/);
        assert.match(error.message, /line 1, column 1/);
        assert.match(error.message, /\$missingFunction/);
        return true;
      },
    );

    await assert.rejects(
      Transpiler.transpile("$add[not-a-number;2]"),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /AntamScript transpilation failed/);
        assert.match(error.message, /line 1, column 1/);
        assert.match(error.message, /Invalid argument/);
        return true;
      },
    );

    await assert.rejects(
      Transpiler.transpile("$add[$if[true;$log[not a value]];2]"),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(
          error.message,
          /^AntamScript transpilation failed: Scope function/,
        );
        assert.ok(error.cause instanceof TypeError);
        return true;
      },
    );

    await assert.rejects(
      Transpiler.transpile("$add[1;2"),
      /unclosed argument list[\s\S]*line 1, column 5/,
    );
  });

  it("evaluates JavaScript strings with $jsEval", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile("$jsEval[1 + 2]", {
      terminator: "$ctx.content",
    });

    assert.equal(
      await result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
      }),
      "3",
    );
  });

  it("binds the runtime data as this in $jsEval", async () => {
    FunctionManager.loadNative();
    const result = await Transpiler.transpile('$jsEval[this.ctx ? "bound" : "missing"]', {
      terminator: "$ctx.content",
    });

    assert.equal(
      await result.run({
        ctx: new Context({ scope: Scope.globalScope() }),
      }),
      "bound",
    );
  });

  it("reads .ass event blocks, arbitrary properties, and multiline code", () => {
    const directory = mkdtempSync(join(tmpdir(), "antamscript-"));
    const file = join(directory, "ping.ass");
    try {
      writeFileSync(
        file,
        `@messageCreate{
name: ping
aliases: ["p", "pong"]
allowBots: false
code: $log[ping]
$log[still ping]
}`,
      );

      const cmds = FileReader.read(file);
      assert.deepEqual(cmds, [
        {
          type: "messageCreate",
          name: "ping",
          aliases: ["p", "pong"],
          allowBots: false,
          code: "$log[ping]\n$log[still ping]",
        },
      ]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
