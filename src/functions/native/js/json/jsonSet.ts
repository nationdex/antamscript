import {
    AntamFunction,
    ArgType,
    FunctionType,
    Scope,
} from "../../../../structure";

export default new AntamFunction({
    name: "jsonSet",
    description: "Adds a JSON key with a value",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "keys;value",
            description:
                "The keys to traverse, with the value to use at the end",
            type: ArgType.Unknown,
            required: true,
            rest: true,
            save: true,
        },
    ],

    importFunctions: [
        "parseJSON",
        [
            "jsonSet",
            (scope: Scope, args: string[]) => {
                const value = args.pop()!;
                const keys = args;
                // @ts-ignore - f$parseJSON will be provided
                return scope.setEnvironment(keys, f$parseJSON(value));
            },
        ],
    ],
    transpile(ctx, [args]) {
        const code = this.code.fn<
            [(scope: Scope, args: string[]) => unknown, Scope, string[]]
        >(
            [
                "f$jsonSet",
                `${this.code.reserved("context")}.scope`,
                args.variable,
            ],
            (setJSON, scope, values) => setJSON(scope, values),
        );
        return this.success(ctx, "void", code);
    },
});
