import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import { AllowedArgTypePreset, AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "color",
  description: "Sets the embed color using a number or hexadecimal string",
  type: FunctionType.Setter,
  output: "void",
  brackets: true,
  args: [
    {
      name: "color",
      description: "The embed color as a number or hexadecimal string",
      type: ArgType.String,
      allow: [ArgType.String, ArgType.Number],
      required: true,
      rest: false,
      save: false,
    },
    {
      name: "index",
      description: "The zero-based index of the embed",
      type: ArgType.Number,
      allow: AllowedArgTypePreset.Number,
      rest: false,
      save: false,
    },
  ],
  importFunctions: [],
  transpile(ctx, [color, index]) {
    ctx.flagDiscordContainerFunctions();
    const code = this.code.fn<
      [GetDiscordContainerFunctionType<"embed">, string | number, number | undefined | null]
    >(["discord$embed", color.code, index.code], (embedFn, color, index) => {
      const resolvedColor =
        typeof color === "number" ? color : Number.parseInt(color.replace(/^(#|0x)/i, ""), 16);
      embedFn(typeof index === "number" && index >= 0 ? index : 0).setColor(resolvedColor);
    });
    return this.success(ctx, "void", code);
  },
});
