import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import * as DiscordJS from "discord.js";
import { Transpiler } from "../src/core/Transpiler";
import { AntamClient, Context, FileReader, FunctionManager, Scope } from "../src/index";

describe("AntamClient", () => {
  it("creates a bot instance and registers the requested native event listener", async () => {
    const client = new AntamClient({
      events: ["clientReady", "messageCreate"],
      intents: ["Guilds", "GuildMessages"],
      prefixes: ["$add[5;10]"],
    });
    assert.equal(client.events.has("AntamScriptNative", "clientReady"), true);
    assert.equal(client.events.has("AntamScriptNative", "messageCreate"), true);
    assert.equal(client.listenerCount("clientReady"), 1);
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
      `$title[Embed Title] $sendMessage[${channelID};with embed]`,
      { terminator: "$ctx.content" },
    );
    assert.equal(
      await withEmbed.run({ ctx: new Context({ scope: Scope.globalScope() }), client }),
      "",
    );
    assert.equal(sentPayloads[2]?.content, "with embed");
    assert.equal(sentPayloads[2]?.embeds?.length, 1);
    assert.equal(sentPayloads[2]?.embeds?.[0]?.data?.title, "Embed Title");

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
    const result = await Transpiler.transpile("$eval[$get[script]]", {
      terminator: "$ctx.content",
    });
    const ctx = new Context({ scope: Scope.globalScope() });
    ctx.scope.setVariable("script", "$add[2;3]");

    assert.equal(
      await result.run({
        ctx,
      }),
      "5",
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
