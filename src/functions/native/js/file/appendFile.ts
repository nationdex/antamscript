import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "appendFile",
    description: "Appends text to a file",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to append to",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "content",
            description: "Text to append",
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
            (fs, filePath, text) => fs.appendFileSync(filePath, text),
        );
        return this.success(ctx, "void", code);
    },
});
