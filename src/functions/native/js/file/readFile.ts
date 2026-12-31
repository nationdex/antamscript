import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "readFile",
    description: "Reads text from a file",
    type: FunctionType.Getter,
    output: ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to read from",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "encoding",
            description: "The encoding to use for the text",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path, encoding]) {
        const code = this.code.fn<
            [typeof import("fs"), string, BufferEncoding]
        >(
            ["mod_fs", path.code, encoding?.code ?? "utf-8"],
            (fs, filePath, enc) => fs.readFileSync(filePath, { encoding: enc }),
        );
        return this.success(ctx, ArgType.String, code);
    },
});
