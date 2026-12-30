"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "typeof",
    description: "Returns the JavaScript type of a value",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "value",
            description: "The value to inspect",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [
        [
            "typeOf",
            (value) => {
                if (typeof value !== "string")
                    return typeof value;
                const text = value.trim();
                if (text === "true" || text === "false")
                    return "boolean";
                if (text === "null")
                    return "object";
                if (text === "undefined")
                    return "undefined";
                if (/^-?\\d+n$/.test(text))
                    return "bigint";
                if (text !== "" && Number.isFinite(Number(text)))
                    return "number";
                try {
                    return typeof JSON.parse(text);
                }
                catch {
                    return "string";
                }
            },
        ],
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn(["f$typeOf", value.code], (typeOf, value) => typeOf(value));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=typeof.js.map