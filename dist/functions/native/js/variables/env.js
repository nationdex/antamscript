"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "env",
    aliases: ["jsonDump"],
    description: "Retrieves an environment value",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "key",
            description: "the key to retreive",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: true,
            save: false,
        },
    ],
    transpile(ctx, [name]) {
        const code = `${this.code.reserved("context")}.scope.getEnvironment(...${name.code})`;
        return this.successJSON(ctx, { json: code }, structure_1.ArgType.Unknown);
    },
});
//# sourceMappingURL=env.js.map