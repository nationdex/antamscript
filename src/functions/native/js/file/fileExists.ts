import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "fileExists",
    aliases: ["existsFile"],
    description: "Checks whether a file exists",
    type: FunctionType.Getter,
    output: ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to check",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importModule: ["fs"],
    transpile(ctx, [path]) {
        const code = this.code.fn<[typeof import("fs"), string]>(
            ["mod_fs", path.code],
            (fs, filePath) => fs.existsSync(filePath),
        );
        return this.success(ctx, ArgType.Boolean, code);
    },
});
