import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "jsonAssign",
    aliases: ["jsonCombine"],
    description: "Combines multiple JSON objects into a single JSON object",
    type: FunctionType.Setter,
    output: [ArgType.Json, "void"],
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable that holds the target object",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
            rest: false,
        },
        {
            name: "other variable",
            description: "The variable to load the result to",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
            rest: false,
        },
        {
            name: "objects",
            description: "The objects from which to copy properties",
            type: ArgType.Json,
            required: true,
            rest: true,
            save: false,
        },
    ],

    importFunctions: [
        [
            "jsonAssign",
            (json: object, objs: object[]) => Object.assign(json, ...objs),
        ],
    ],
    transpile(ctx, [variable, other, objects]) {
        const assigned = this.code.fn<
            [(json: object, objects: object[]) => object, object, object[]]
        >(
            [
                "f$jsonAssign",
                `${this.code.getEnvironment(variable.code)} || {}`,
                objects.code,
            ],
            (assign, json, values) => assign(json, values),
        );
        const code = this.code.setEnvironment(other.code, assigned);
        return this.success(ctx, "void", code);
    },
});
