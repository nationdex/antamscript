import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "deleteFile",
    aliases: ["removeFile"],
    description: "Deletes a file",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "path",
            description: "File to delete",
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
            (fs, filePath) => fs.unlinkSync(filePath),
        );
        return this.success(ctx, "void", code);
    },
});
