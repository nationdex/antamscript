"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("../../../../core");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "c",
    aliases: ["comment"],
    description: "Adds a comment to the code",
    type: structure_1.FunctionType.Getter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "content",
            description: "The content to add as a comment",
            rest: true,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            save: false,
            raw: true,
        },
    ],
    transpile(ctx, [value]) {
        const code = `/** ${JSON.parse(value.code).join(core_1.Parser.GlobalFunctionConfig.argSplitter)} */`;
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=c.js.map