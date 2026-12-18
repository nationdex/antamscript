import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import { AntamFunction, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "addActionRow",
  description: "Starts a new legacy message action row for subsequent buttons",
  type: FunctionType.Setter,
  output: "void",
  brackets: false,
  importFunctions: [],
  transpile(ctx) {
    ctx.flagDiscordContainerFunctions();
    const code = this.code.fn<
      GetDiscordContainerFunctionType<"addActionRow">
    >(["discord$addActionRow"], (addActionRow) => addActionRow());
    return this.success(ctx, "void", code);
  },
});
