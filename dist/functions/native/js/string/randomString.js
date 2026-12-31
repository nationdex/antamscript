"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "randomString",
    aliases: ["randomstring"],
    description: "Generates a random string of the requested length",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "length",
            description: "The number of characters to generate",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "characters",
            description: "Optional characters to use; defaults to letters and digits",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [
        [
            "randomString",
            (chars, length) => {
                if (!Number.isInteger(length) || length < 0)
                    throw new RangeError("String length must be a non-negative integer");
                return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)] ?? "").join("");
            },
        ],
    ],
    transpile(ctx, [length, characters]) {
        const code = this.code.fn(["f$randomString", characters.code, length.code], (randomString, chars, length) => randomString(String(chars ??
            "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"), length));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=randomString.js.map