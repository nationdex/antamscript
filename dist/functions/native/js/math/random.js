"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "random",
    description: "Returns a random integer between min (inclusive) and max (inclusive)",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "min",
            description: "The minimum value (inclusive), defaults to 0",
            rest: false,
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number, structure_1.ArgType.String],
            required: false,
            save: false,
        },
        {
            name: "max",
            description: "The maximum value (inclusive), defaults to 1",
            rest: false,
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number, structure_1.ArgType.String],
            required: false,
            save: false,
        },
        {
            name: "as decimals",
            description: "Returns the number as a decimal or not, defaults to false",
            rest: false,
            type: structure_1.ArgType.Boolean,
            allow: [structure_1.ArgType.Boolean],
            required: false,
            save: false,
        },
    ],
    importFunctions: ["random"],
    transpile(ctx, [min, max, decimals]) {
        const code = this.code.fn(["f$random", min.code, max.code, decimals.code], (random, min, max, decimals) => random(min || undefined, max || undefined, decimals || undefined));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=random.js.map