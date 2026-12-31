# AntamScript

AntamScript is a JavaScript library for building Discord bots with a powerful scripting and command system.

## Installation

Install AntamScript with pnpm:

```bash
pnpm add @nationdex/antamscript
```

## Quick start

Create a `bot.ts` file:

```ts
import { AntamClient } from "@nationdex/antamscript";

const client = new AntamClient({
  events: ["messageCreate"],
  intents: ["Guilds", "GuildMessages", "MessageContent"],
  prefixes: ["!"],
});

client.commands.add({
  type: "messageCreate",
  name: "ping",
  code: "pong! $pingms",
});

await client.login(process.env.DISCORD_TOKEN);
```

### Slash commands

Register slash commands with `client.applicationCommands.add()`.

```ts
import { SlashCommandBuilder } from "discord.js";

await client.applicationCommands.add({
  data: new SlashCommandBuilder()
    .setName("greet")
    .setDescription("Greets a user")
    .addUserOption((option) =>
      option.setName("user").setDescription("User to greet").setRequired(true),
    ),
  code: "Hello, $option[user]!",
});
```

Prefix commands use `$message[index]` for raw message arguments. Slash commands use
`$option[name]` for named options.

## Contributing

Development setup, scripts, and contribution guidelines are available in [CONTRIBUTING.md](CONTRIBUTING.md).

## Maintainers

| Maintainer | Role               |
| ---------- | ------------------ |
| ariel-aram | Founder/Leader     |
| adidotzip  | Frontend Developer |
| user-lezi  | Backend Developer  |
| Kino7916   | Backend Developer  |

## License

This project is licensed under the Apache-2.0 license. See [LICENSE](LICENSE).
