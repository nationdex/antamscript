"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "httpResult",
    description: "Gets the saved HTTP response body or a nested value from it",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "keys",
            description: "Optional keys to traverse inside the response saved as http",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: false,
            rest: true,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [keys]) {
        const code = this.code.fn([this.code.reserved("context"), keys.code], (context, keys) => context.scope.getEnvironment("http", ...keys));
        return this.successJSON(ctx, { json: code }, structure_1.ArgType.Unknown);
    },
});
//# sourceMappingURL=httpResult.js.map