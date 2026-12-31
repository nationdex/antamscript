"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "jsonSet",
    description: "Adds a JSON key with a value",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "keys;value",
            description: "The keys to traverse, with the value to use at the end",
            type: structure_1.ArgType.Unknown,
            required: true,
            rest: true,
            save: true,
        },
    ],
    importFunctions: [
        "parseJSON",
        [
            "jsonSet",
            (scope, args) => {
                const value = args.pop();
                const keys = args;
                // @ts-ignore - f$parseJSON will be provided
                return scope.setEnvironment(keys, f$parseJSON(value));
            },
        ],
    ],
    transpile(ctx, [args]) {
        const code = this.code.fn([
            "f$jsonSet",
            `${this.code.reserved("context")}.scope`,
            args.variable,
        ], (setJSON, scope, values) => setJSON(scope, values));
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=jsonSet.js.map