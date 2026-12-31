import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "writeFile",
    description: "Writes text to a file",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to write to",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "content",
            description: "Text to write",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path, content]) {
        const code = this.code.fn<[typeof import("fs"), string, string]>(
            ["mod_fs", path.code, content.code],
            (fs, filePath, text) => fs.writeFileSync(filePath, text),
        );
        return this.success(ctx, "void", code);
    },
});
