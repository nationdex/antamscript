"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "appendFile",
    description: "Appends text to a file",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to append to",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "content",
            description: "Text to append",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path, content]) {
        const code = this.code.fn(["mod_fs", path.code, content.code], (fs, filePath, text) => fs.appendFileSync(filePath, text));
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=appendFile.js.map