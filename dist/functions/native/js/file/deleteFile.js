"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "deleteFile",
    aliases: ["removeFile"],
    description: "Deletes a file",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to delete",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path]) {
        const code = this.code.fn(["mod_fs", path.code], (fs, filePath) => fs.unlinkSync(filePath));
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=deleteFile.js.map