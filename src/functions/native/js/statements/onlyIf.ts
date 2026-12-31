import {
  AllowedArgTypePreset,
  AntamFunction,
  ArgType,
  Context,
  FunctionType,
} from "../../../../structure";

export default new AntamFunction({
  name: "onlyIf",
  description: "Stops execution if the condition is not matched",
  brackets: true,
  type: FunctionType.Scope,
  output: "void",
  args: [
    {
      name: "condition",
      description: "The condition to evaluate",
      condition: true,
      rest: false,
      required: true,
      type: ArgType.Unknown,
      allow: AllowedArgTypePreset.Any,
      save: false,
    },
    {
      name: "code",
      description: "The code to execute if the condition fails",
      rest: false,
      required: false,
      type: ArgType.String,
      allow: AllowedArgTypePreset.String,
      raw: true,
      save: false,
    },
  ],

  async transpile(ctx: Context, [condition]) {
    const failureBody = this.hasField(1)
      ? await this.transpileCodeArg(1, ctx, true)
      : null;
    if (this.hasField(1) && !failureBody)
      return this.error(ctx, '"onlyIf" failed to transpile error code');

    const statements = failureBody
      ? [...failureBody.declarations, failureBody.code].filter(Boolean).join("\n")
      : "";
    const code = `if (!(${condition.code})) { ${statements}\nreturn ${this.code.reserved("context")}; }`;
    return this.success(ctx, "void", code);
  },
});
