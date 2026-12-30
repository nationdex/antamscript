"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "readFile",
    description: "Reads text from a file",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to read from",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "encoding",
            description: "The encoding to use for the text",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path, encoding]) {
        const code = this.code.fn(["mod_fs", path.code, encoding?.code ?? "utf-8"], (fs, filePath, enc) => fs.readFileSync(filePath, { encoding: enc }));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=readFile.js.map