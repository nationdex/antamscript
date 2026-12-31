import type { Context } from "../../../../structure";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "httpResult",
    description: "Gets the saved HTTP response body or a nested value from it",
    type: FunctionType.Getter,
    output: ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "keys",
            description:
                "Optional keys to traverse inside the response saved as http",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: false,
            rest: true,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [keys]) {
        const code = this.code.fn<[Context, string[]]>(
            [this.code.reserved("context"), keys.code],
            (context, keys) => context.scope.getEnvironment("http", ...keys),
        );
        return this.successJSON(ctx, { json: code }, ArgType.Unknown);
    },
});
