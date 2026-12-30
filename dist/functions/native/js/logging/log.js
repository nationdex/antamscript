"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "log",
    description: "Logs to the console",
    type: structure_1.FunctionType.Getter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "content",
            description: "The content to turn log",
            rest: true,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn([value.code], (values) => console.log(...values));
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=log.js.map