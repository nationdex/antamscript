"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "isJSON",
    aliases: ["isValidJSON"],
    description: "Checks whether given JSON is valid",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "json",
            description: "The value to check",
            type: structure_1.ArgType.Unknown,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importFunctions: ["isValidJSON"],
    transpile(ctx, [json]) {
        const code = this.code.fn(["f$isValidJSON", json.code], (isValidJSON, json) => isValidJSON(json));
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=isJSON.js.map