import { FunctionManager } from "../managers";
import {
    ArgType,
    Code,
    Context,
    type FunctionOutputType,
    FunctionType,
    type IArg,
    AntamError,
    ErrorType,
} from "../structure";
import {
    Conditions,
    OperatorType,
    type ITranspiledFunction,
    TranspiledFunction,
} from "../structure/@internal/TranspiledFunction";
import { minifyCode } from "../utils/minifyCode";
import { parseStringToData } from "../utils/parseData";
import type { AntamClient } from "./AntamClient";
import type { BaseCommand } from "../structure/base/BaseCommand";
import {
    FunctionOperator,
    type IGlobalFunctionConfig,
    type Node,
    type ParsedResult,
    Parser,
} from "./Parser";
import { PartialDiscordContext } from "../discordjs/typings";
import { createRequire } from "node:module";
import { discordContainerFunctionsCode } from "../discordjs/Container";

export enum TextBehavior {
    Top,
    Literal,
    Ignore,
}

export interface ITranspilerOptions {
    scopeData?: {
        functions?: [string, string][];
        name?: string;
    };
    /**
     * if true, code such as "hello $username[]" will be transpiled as it is, if false, top level textnodes are ignored
     */
    ignoreText?: boolean;
    terminator?: string;
    minify?: boolean;
    client?: AntamClient;
    parserOptions?: Partial<IGlobalFunctionConfig>;
}

export interface TranspiledResultRunData {
    ctx: Context;
    client?: AntamClient;
    command?: BaseCommand | null;
    discord?: PartialDiscordContext;
    transpiler?: typeof Transpiler;
}

export interface TranspiledResult {
    run: (data: TranspiledResultRunData) => Promise<unknown>;
    input: string;
    code: string;
    minifiedCode: string | null;
    ctx: Context;
    parsed: ParsedResult;
}

interface CompiledNodes {
    code: string;
    output: FunctionOutputType;
    literal?: string;
    numericString?: boolean;
}

interface AllowedArgumentTypes {
    types: Set<ArgType>;
    enumValues: Set<string | number>;
    allowVoid: boolean;
}

const colorNames: Record<string, number> = {
    aqua: 0x00ffff,
    black: 0x000000,
    blue: 0x0000ff,
    brown: 0xa52a2a,
    coral: 0xff7f50,
    crimson: 0xdc143c,
    cyan: 0x00ffff,
    fuchsia: 0xff00ff,
    gold: 0xffd700,
    gray: 0x808080,
    grey: 0x808080,
    green: 0x008000,
    indigo: 0x4b0082,
    ivory: 0xfffff0,
    khaki: 0xf0e68c,
    lavender: 0xe6e6fa,
    lime: 0x00ff00,
    magenta: 0xff00ff,
    maroon: 0x800000,
    navy: 0x000080,
    olive: 0x808000,
    orange: 0xffa500,
    orchid: 0xda70d6,
    pink: 0xffc0cb,
    plum: 0xdda0dd,
    purple: 0x800080,
    red: 0xff0000,
    rebeccapurple: 0x663399,
    salmon: 0xfa8072,
    silver: 0xc0c0c0,
    teal: 0x008080,
    transparent: 0x000000,
    turquoise: 0x40e0d0,
    violet: 0xee82ee,
    white: 0xffffff,
    yellow: 0xffff00,
};

function isTimeDuration(value: string) {
    return /^\s*(?:\d+(?:\.\d+)?\s*(?:milliseconds?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w)\s*)+$/i.test(
        value,
    );
}

export class Transpiler {
    private static readonly DataKeys: Record<
        string,
        keyof TranspiledResultRunData
    > = {
        [Code.reservedNames.context]: "ctx",
        [Code.reservedNames.client]: "client",
        [Code.reservedNames.command]: "command",
        [Code.reservedNames.discord]: "discord",
        [Code.reservedNames.transpiler]: "transpiler",
    };

    private constructor() {}

    public static async transpile(
        code: string,
        options: ITranspilerOptions = {},
    ): Promise<TranspiledResult> {
        try {
            return await Transpiler.transpileInternal(code, options);
        } catch (error) {
            throw AntamError.withContext(error, {
                phase: "transpilation",
                source: code,
            });
        }
    }

    private static async transpileInternal(
        code: string,
        options: ITranspilerOptions,
    ): Promise<TranspiledResult> {
        const minify = options.minify !== false;
        const parsed = Parser.parse(code, [], options.parserOptions);
        if (options.ignoreText === true)
            parsed.ast = parsed.ast.filter((v) => v.type !== "text");

        const ctx = new Context({
            scope: "global",
        });
        if (options.scopeData) {
            if (options.scopeData.name) ctx.scope.name = options.scopeData.name;
            for (const [name, fn] of options.scopeData.functions ?? [])
                ctx.scope.addFunction(name, fn);
        }

        let transpiledCode: string;
        if (parsed.fns.size && parsed.ast.length) {
            const res = await Transpiler.execute(
                parsed,
                ctx,
                TextBehavior.Top,
                code,
            );

            const D = Code.reservedNames.data;
            const bindings = Object.entries(Transpiler.DataKeys).map(
                ([name, key]) => `const ${name} = ${D}.${key};`,
            );

            if (res.requestDiscordContainer)
                ctx.scope.modules.set("discord.js", 'require("discord.js")');

            transpiledCode = [
                `async (${D}) => {`,
                ...bindings,
                `const startTime = performance.now();`,
                ctx.scope.scopeModules(),
                res.requestDiscordContainer
                    ? `const container = ${Code.reserved("context")}.discordContainer ?? {}; ${Code.reserved("context")}.discordContainer = container;`
                    : "const container = {};",
                res.requestDiscordContainer
                    ? discordContainerFunctionsCode
                    : "",
                ctx.scope.scopeFunctions(),
                res.code,
                `${Code.reservedNames.context}.content = ${Code.reservedNames.context}.content.trim();`,
                `return ${
                    typeof options.terminator === "string"
                        ? options.terminator
                        : Code.reservedNames.context
                };`,
                `}`,
            ].join("\n");
        } else
            transpiledCode = `async () => ${JSON.stringify(parsed.ast.map((x) => x.raw).join(""))}`;

        let minifiedTranspiledCode: string | null = null;
        if (minify) {
            try {
                minifiedTranspiledCode = minifyCode(
                    `const run = ${transpiledCode};`,
                    2,
                    false,
                );
                const minifiedFunction = minifiedTranspiledCode.match(
                    /^(\/\*.*\*\/\n)(?:const|let|var) run=(.+);$/,
                );
                minifiedTranspiledCode = minifiedFunction
                    ? `${minifiedFunction[1] ?? ""}${minifiedFunction[2] ?? ""}` ||
                      null
                    : null;
            } catch (minifyErr: unknown) {
                console.warn(
                    "Minification failed, falling back to original code",
                );
                console.warn(
                    minifyErr instanceof Error
                        ? minifyErr.message
                        : String(minifyErr),
                );
                minifiedTranspiledCode = null; // Fall back to original
            }
        }

        const funcstr = minifiedTranspiledCode ?? transpiledCode;

        // Executing the generated function is the transpiler's runtime contract.
        // Eval is safe here: the code is generated from validated AST nodes.
        const execute = eval(
            `const f = ${funcstr}; f`,
        ) as TranspiledResult["run"];
        const run: TranspiledResult["run"] = async (data) => {
            try {
                const res = (await execute({
                    ...data,
                    transpiler: Transpiler,
                })) as any;
                if (res instanceof Context) {
                    const returned = res.returned();
                    if (returned !== undefined && returned !== null) {
                        res.content = String(returned);
                    }
                }
                return res;
            } catch (error) {
                throw AntamError.withContext(error, {
                    phase: "execution",
                    source: code,
                });
            }
        };

        return {
            run,
            input: code,
            code: transpiledCode,
            minifiedCode: minifiedTranspiledCode,
            ctx,
            parsed,
        };
    }

    private static async execute(
        parsed: ParsedResult,
        ctx: Context,
        textBehiavour: TextBehavior = TextBehavior.Top,
        source = "",
    ): Promise<{
        code: string;
        ctx: Context;
        fromData: Set<string>;
        requestDiscordContainer: boolean;
    }> {
        const fromData = new Set<string>();
        if (textBehiavour === TextBehavior.Top)
            fromData.add(Code.reservedNames.context);
        const body: string[] = [];
        let requestDiscordContainer = false;

        for (const node of parsed.ast) {
            if (node.type === "text") {
                if (textBehiavour !== TextBehavior.Ignore)
                    body.push(
                        textBehiavour === TextBehavior.Top
                            ? Code.contextContent.append(node.raw)
                            : Code.stringLiteral(node.raw),
                    );
                continue;
            }

            const pre: string[] = [];
            const silent = node.operators.some(
                (operator) => operator.type === FunctionOperator.Silent,
            );
            try {
                const data = await Transpiler.transpileFunction(node, ctx, pre);
                if (!data)
                    throw new Error(`Function Data not found for ${node.raw}`);

                const fn = new TranspiledFunction(data);

                const ret = await fn.execute(ctx);
                if (!ret.success && !ret.return) throw ret.value;
                if (ctx.discordContainerFunctions)
                    requestDiscordContainer = true;

                const statements = [...pre, ...fn.declarations];

                const out = ret.value as string | null;
                if (out != null && out !== "") {
                    const isVoid = fn.fn.data.output === "void";
                    if (isVoid) {
                        const statement = out.trimEnd().endsWith(";")
                            ? out
                            : `${out};`;
                        statements.push(statement);
                    } else {
                        if (
                            textBehiavour === TextBehavior.Top &&
                            fn.fn.data.type !== FunctionType.Declaration
                        )
                            statements.push(
                                Code.contextContent.appendExpr(out),
                            );
                        else statements.push(out);
                    }
                }

                body.push(
                    ...(silent
                        ? [`try { ${statements.join("\n")} } catch {}`]
                        : statements),
                );
            } catch (error) {
                if (!silent) {
                    throw AntamError.withContext(error, {
                        phase: "transpilation",
                        source,
                        position: node.position,
                    });
                }
            }
        }
        return {
            code: body.join("\n"),
            ctx,
            fromData,
            requestDiscordContainer,
        };
    }

    /** Compiles one argument (a list of text/function nodes) into a JS expression. */
    private static async transpileNodes(
        nodes: Node[],
        ctx: Context,
        pre: string[],
    ): Promise<CompiledNodes> {
        const parts: string[] = [];
        const partComments: string[] = [];
        const outputs: FunctionOutputType[] = [];
        const numericParts: boolean[] = [];
        let actualComment = "";
        let literal: string | undefined;
        for (const n of nodes) {
            if (n.type === "text") {
                parts.push(Code.stringLiteral(n.value));
                partComments.push(actualComment);
                actualComment = "";
                outputs.push(ArgType.String);
                numericParts.push(
                    n.value.trim() === "" || Number.isFinite(Number(n.value)),
                );
                if (nodes.length === 1) literal = n.value;
                continue;
            }
            const silent = n.operators.some(
                (operator) => operator.type === FunctionOperator.Silent,
            );
            try {
                const nestedPre: string[] = [];
                const data = await Transpiler.transpileFunction(
                    n,
                    ctx,
                    nestedPre,
                );
                if (!data)
                    throw new Error(`Function Data not found for ${n.raw}`);

                const fn = new TranspiledFunction(data);
                const ret = await fn.execute(ctx);
                if (!ret.success) throw ret.value;
                if (fn.fn.data.type === FunctionType.Scope)
                    throw new TypeError(
                        `Scope function "${n.name}" cannot be used as an argument value`,
                    );
                if (ret.valueType === "void" && fn.fn.name !== "c")
                    throw new TypeError(
                        `Function "${n.name}" does not produce an argument value`,
                    );

                const expression = String(ret.value ?? "undefined");
                if (fn.fn.name === "c") {
                    actualComment += `${expression} `;
                } else {
                    partComments.push(actualComment);
                    actualComment = "";
                    outputs.push(ret.valueType);
                    numericParts.push(
                        Transpiler.getAllowedArgumentTypes(
                            ret.valueType,
                        ).types.has(ArgType.Number),
                    );
                    if (silent) {
                        const statements = [...nestedPre, ...fn.declarations];
                        parts.push(
                            `(() => { try { ${statements.join("\n")} return (${expression}); } catch { return undefined; } })()`,
                        );
                    } else {
                        pre.push(...nestedPre, ...fn.declarations);
                        parts.push(expression);
                    }
                }
            } catch (error) {
                if (!silent) throw error;
                parts.push("undefined");
                partComments.push(actualComment);
                actualComment = "";
                outputs.push(ArgType.Unknown);
                numericParts.push(false);
            }
        }
        if (!parts.length)
            return {
                code: actualComment + Code.stringLiteral(""),
                output: ArgType.String,
                literal: "",
            };
        return {
            code:
                (parts.length === 1
                    ? `${partComments[0]}${parts[0]}`
                    : `(${parts.map((part, index) => `${partComments[index]}${part}`).join(" + ")})`) +
                actualComment,
            output: parts.length === 1 ? outputs[0] : ArgType.String,
            literal,
            numericString:
                parts.length > 1 &&
                numericParts.every((isNumeric) => isNumeric),
        };
    }

    private static async transpileFunction(
        node: Node,
        ctx: Context,
        pre: string[],
    ): Promise<ITranspiledFunction | null> {
        if (node.type !== "function") return null;
        const functionData = FunctionManager.get(node.name);
        if (!functionData) {
            throw new AntamError(null, ErrorType.UnknownFunction, node.name);
        }
        if (node.args == null && functionData.data.brackets === true) {
            throw new AntamError(
                functionData,
                ErrorType.MissingFields,
                node.name,
            );
        }
        const definedArgs = functionData.data.args ?? [];
        const providedArgs = node.args ?? [];
        const bracketlessCall =
            node.args == null && functionData.data.brackets === false;
        const requiredCount = definedArgs.filter(
            (a) => a.required === true,
        ).length;
        if (!bracketlessCall && providedArgs.length < requiredCount) {
            throw new AntamError(
                functionData,
                ErrorType.TooFewArgs,
                node.name,
                requiredCount,
                providedArgs.length,
            );
        }
        const hasRest = definedArgs.some((a) => a.rest === true);
        if (!hasRest && providedArgs.length > definedArgs.length) {
            throw new AntamError(
                functionData,
                ErrorType.TooManyArgs,
                node.name,
                definedArgs.length,
                providedArgs.length,
            );
        }

        const lastArg = definedArgs[definedArgs.length - 1];
        const fields: NonNullable<ITranspiledFunction["fields"]>[0][] = [];

        if (bracketlessCall) {
            for (const arg of definedArgs) {
                if (arg.rest) break;
                fields.push({
                    code: "undefined",
                    arg,
                    resolve: () => "undefined",
                });
            }
        }

        for (let i = 0; i < providedArgs.length; i++) {
            const arg = definedArgs[i] ?? (hasRest ? lastArg : undefined);
            if (!arg) break;

            if (arg.raw) {
                const rawNodes = providedArgs[i];
                const rawSource = rawNodes.map((n) => n.raw).join("");
                fields.push({
                    code: Code.stringLiteral(rawSource),
                    nodes: rawNodes,
                    arg,
                    resolve: () => Code.stringLiteral(rawSource),
                });
                continue;
            }

            let compiled: CompiledNodes;
            if (arg.condition) {
                const condition = Parser.parseCondition(providedArgs[i]);
                const lhs = await Transpiler.transpileNodes(
                    condition.lhs,
                    ctx,
                    pre,
                );
                const rhs = condition.rhs
                    ? await Transpiler.transpileNodes(condition.rhs, ctx, pre)
                    : null;
                const conditionCode = (part: CompiledNodes) =>
                    part.literal === undefined
                        ? part.code
                        : Transpiler.conditionLiteralCode(part.literal);
                const resolve = Conditions[condition.operator as OperatorType];
                compiled = {
                    code: resolve(
                        conditionCode(lhs),
                        rhs ? conditionCode(rhs) : "",
                    ),
                    output: ArgType.Boolean,
                };
            } else {
                compiled = await Transpiler.transpileNodes(
                    providedArgs[i],
                    ctx,
                    pre,
                );
            }
            Transpiler.validateArgument(arg, compiled);
            const casted = Transpiler.castArgument(arg, compiled.code);
            fields.push({ code: casted.code, arg, resolve: () => casted.code });
            for (const [name, fn] of casted.functions)
                ctx.scope.addFunction(name, `(${fn.toString()})`);
        }

        return {
            node,
            fields: node.args == null && !bracketlessCall ? null : fields,
        };
    }

    private static conditionLiteralCode(literal: string) {
        const value = parseStringToData(literal);
        if (typeof value === "bigint") return `${value}n`;
        return value === undefined ? "undefined" : JSON.stringify(value);
    }

    private static getAllowedArgumentTypes(
        value: FunctionOutputType,
    ): AllowedArgumentTypes {
        const types = new Set<ArgType>();
        const enumValues = new Set<string | number>();
        let allowVoid = false;

        const addAllowedType = (value: unknown) => {
            if (typeof value === "number" && ArgType[value] !== undefined) {
                types.add(value);
            } else if (Array.isArray(value)) {
                for (const item of value) addAllowedType(item);
            } else if (value === "void") {
                allowVoid = true;
            } else if (value && typeof value === "object") {
                types.add(ArgType.Enum);
                for (const [key, enumValue] of Object.entries(value)) {
                    if (
                        !/^\d+$/.test(key) &&
                        (typeof enumValue === "string" ||
                            typeof enumValue === "number")
                    ) {
                        enumValues.add(enumValue);
                        enumValues.add(key.toLowerCase());
                    }
                }
            }
        };

        addAllowedType(value);
        return { types, enumValues, allowVoid };
    }

    private static validateArgument(arg: IArg, compiled: CompiledNodes) {
        const allowed = Transpiler.getAllowedArgumentTypes(
            arg.allow ?? arg.type,
        );
        if (arg.enum) {
            const enumTypes = Transpiler.getAllowedArgumentTypes(arg.enum);
            for (const value of enumTypes.enumValues)
                allowed.enumValues.add(value);
            allowed.types.add(ArgType.Enum);
        }
        const matchesEnumValue = (enumValue: string | number, value: string) =>
            typeof enumValue === "string"
                ? enumValue.toLowerCase() === value.toLowerCase()
                : String(enumValue) === value;
        const isAllowedLiteral = (value: string) => {
            if (
                allowed.enumValues.size &&
                ![...allowed.enumValues].some((enumValue) =>
                    matchesEnumValue(enumValue, value),
                )
            )
                return false;

            for (const type of allowed.types) {
                if (type === ArgType.String || type === ArgType.Unknown)
                    return true;
                if (
                    type === ArgType.Number &&
                    value.trim() !== "" &&
                    Number.isFinite(Number(value))
                )
                    return true;
                if (
                    type === ArgType.Boolean &&
                    (value === "true" || value === "false")
                )
                    return true;
                if (type === ArgType.Snowflake && /^\d{17,20}$/.test(value))
                    return true;
                if (type === ArgType.Date) {
                    if (value === "") return true;
                    const parsed = Number(value);
                    if (value.trim() !== "" && Number.isFinite(parsed))
                        return true;
                    if (Number.isFinite(Date.parse(value))) return true;
                }
                if (type === ArgType.URL) {
                    if (value === "") return true;
                    try {
                        new URL(value);
                        return true;
                    } catch {
                        continue;
                    }
                }
                if (type === ArgType.Color) {
                    const color = value.trim().toLowerCase();
                    if (
                        color === "random" ||
                        Object.prototype.hasOwnProperty.call(
                            colorNames,
                            color,
                        ) ||
                        /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color) ||
                        (/^\d+$/.test(color) &&
                            Number.isInteger(Number(color)) &&
                            Number(color) >= 0 &&
                            Number(color) <= 0xffffff)
                    )
                        return true;
                }
                if (
                    type === ArgType.Time &&
                    (isTimeDuration(value) ||
                        (value.trim() !== "" && Number.isFinite(Number(value))))
                )
                    return true;
                if (type === ArgType.Json) {
                    try {
                        const parsed = parseStringToData(value);
                        if (parsed !== null && typeof parsed === "object")
                            return true;
                    } catch {
                        // Invalid JSON literals are rejected below.
                    }
                }
                if (
                    type === ArgType.Enum &&
                    (!allowed.enumValues.size ||
                        [...allowed.enumValues].some((enumValue) =>
                            matchesEnumValue(enumValue, value),
                        ))
                )
                    return true;
            }
            return allowed.allowVoid && value === "undefined";
        };

        let valid: boolean;
        if (compiled.literal !== undefined) {
            valid = isAllowedLiteral(compiled.literal);
        } else {
            const output = Transpiler.getAllowedArgumentTypes(compiled.output);
            valid =
                output.types.has(ArgType.Unknown) ||
                [...output.types].some((type) =>
                    [...allowed.types].some(
                        (allowedType) =>
                            allowedType === type ||
                            (allowedType === ArgType.Date &&
                                [ArgType.String, ArgType.Number].includes(
                                    type,
                                )) ||
                            (allowedType === ArgType.URL &&
                                type === ArgType.String) ||
                            (allowedType === ArgType.Color &&
                                [ArgType.String, ArgType.Number].includes(
                                    type,
                                )) ||
                            (allowedType === ArgType.Time &&
                                [ArgType.String, ArgType.Number].includes(
                                    type,
                                )),
                    ),
                ) ||
                (output.types.has(ArgType.Enum) &&
                    allowed.types.has(ArgType.Enum)) ||
                (compiled.numericString === true &&
                    allowed.types.has(ArgType.Number));
        }

        if (!valid) {
            const expected = [...allowed.types].map((type) => ArgType[type]);
            if (allowed.enumValues.size)
                expected.push(`enum(${[...allowed.enumValues].join(", ")})`);
            const actual =
                compiled.literal !== undefined
                    ? typeof parseStringToData(compiled.literal)
                    : typeof compiled.output === "number"
                      ? ArgType[compiled.output]
                      : "void";
            throw new AntamError(
                null,
                ErrorType.InvalidArgType,
                arg.name,
                expected.join(" | ") || "a valid value",
                actual,
            );
        }
    }

    public static castToType(
        type: ArgType,
        code: string,
        ctx?: Context,
    ): { code: string; functions: [string, Function][] } {
        let result: { code: string; functions: [string, Function][] };
        switch (type) {
            case ArgType.String:
                result = { code: `String(${code})`, functions: [] };
                break;
            case ArgType.Snowflake:
                result = {
                    code: `f$resolveSnowflakeArg(${code})`,
                    functions: [
                        [
                            "resolveSnowflakeArg",
                            (arg: any) => {
                                if (typeof arg == "string") return arg;
                                return "id" in arg ? arg.id : String(arg);
                            },
                        ],
                    ],
                };
                break;
            case ArgType.Number:
                result = { code: `Number(${code})`, functions: [] };
                break;
            case ArgType.Boolean:
                result = {
                    code: `f$bool(${code})`,
                    functions: [
                        [
                            "bool",
                            (v: any) =>
                                v == "true"
                                    ? true
                                    : v == "false"
                                      ? false
                                      : Boolean(v),
                        ],
                    ],
                };
                break;
            case ArgType.Json:
                result = {
                    code: `f$json(${code})`,
                    functions: [
                        [
                            "json",
                            (v: any) =>
                                typeof v === "string" ? JSON.parse(v) : v,
                        ],
                    ],
                };
                break;
            case ArgType.URL:
                result = {
                    code: `f$url(${code})`,
                    functions: [
                        [
                            "url",
                            (value: string | URL | null | undefined) =>
                                value == null || value === ""
                                    ? value
                                    : new URL(value),
                        ],
                    ],
                };
                break;
            case ArgType.Date:
                result = {
                    code: `f$date(${code})`,
                    functions: [
                        [
                            "date",
                            (
                                value:
                                    string | number | Date | null | undefined,
                            ) =>
                                value == null || value === ""
                                    ? value
                                    : new Date(
                                          value instanceof Date
                                              ? value.getTime()
                                              : value,
                                      ),
                        ],
                    ],
                };
                break;
            case ArgType.Color:
                result = {
                    code: `f$color(${code})`,
                    functions: [
                        [
                            "color",
                            (value: string | number) => {
                                if (typeof value === "number") {
                                    if (
                                        Number.isInteger(value) &&
                                        value >= 0 &&
                                        value <= 0xffffff
                                    )
                                        return value;
                                    throw new RangeError(
                                        "Color numbers must be integers between 0 and 16777215",
                                    );
                                }

                                const colors: Record<string, number> = {
                                    aqua: 0x00ffff,
                                    black: 0x000000,
                                    blue: 0x0000ff,
                                    brown: 0xa52a2a,
                                    coral: 0xff7f50,
                                    crimson: 0xdc143c,
                                    cyan: 0x00ffff,
                                    fuchsia: 0xff00ff,
                                    gold: 0xffd700,
                                    gray: 0x808080,
                                    grey: 0x808080,
                                    green: 0x008000,
                                    indigo: 0x4b0082,
                                    ivory: 0xfffff0,
                                    khaki: 0xf0e68c,
                                    lavender: 0xe6e6fa,
                                    lime: 0x00ff00,
                                    magenta: 0xff00ff,
                                    maroon: 0x800000,
                                    navy: 0x000080,
                                    olive: 0x808000,
                                    orange: 0xffa500,
                                    orchid: 0xda70d6,
                                    pink: 0xffc0cb,
                                    plum: 0xdda0dd,
                                    purple: 0x800080,
                                    red: 0xff0000,
                                    rebeccapurple: 0x663399,
                                    salmon: 0xfa8072,
                                    silver: 0xc0c0c0,
                                    teal: 0x008080,
                                    transparent: 0x000000,
                                    turquoise: 0x40e0d0,
                                    violet: 0xee82ee,
                                    white: 0xffffff,
                                    yellow: 0xffff00,
                                };
                                const normalized = value.trim().toLowerCase();
                                if (normalized === "random")
                                    return Math.floor(
                                        Math.random() * 0x1000000,
                                    );
                                if (
                                    Object.prototype.hasOwnProperty.call(
                                        colors,
                                        normalized,
                                    )
                                )
                                    return colors[normalized];
                                if (/^#[\da-f]{3}$/i.test(normalized)) {
                                    return Number.parseInt(
                                        normalized
                                            .slice(1)
                                            .split("")
                                            .map((digit) => digit + digit)
                                            .join(""),
                                        16,
                                    );
                                }
                                if (/^#[\da-f]{6}$/i.test(normalized))
                                    return Number.parseInt(
                                        normalized.slice(1),
                                        16,
                                    );
                                throw new TypeError(`Invalid color: ${value}`);
                            },
                        ],
                    ],
                };
                break;
            case ArgType.Time:
                result = {
                    code: `f$time(${code})`,
                    functions: [
                        [
                            "time",
                            (value: string | number) => {
                                if (typeof value === "number") {
                                    if (Number.isFinite(value)) return value;
                                    throw new TypeError(
                                        "Time values must be finite",
                                    );
                                }

                                if (
                                    !/^\s*(?:\d+(?:\.\d+)?\s*(?:milliseconds?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w)\s*)+$/i.test(
                                        value,
                                    )
                                )
                                    throw new TypeError(
                                        `Invalid duration: ${value}`,
                                    );
                                const units: Record<string, number> = {
                                    ms: 1,
                                    millisecond: 1,
                                    milliseconds: 1,
                                    s: 1000,
                                    sec: 1000,
                                    secs: 1000,
                                    second: 1000,
                                    seconds: 1000,
                                    m: 60000,
                                    min: 60000,
                                    mins: 60000,
                                    minute: 60000,
                                    minutes: 60000,
                                    h: 3600000,
                                    hr: 3600000,
                                    hrs: 3600000,
                                    hour: 3600000,
                                    hours: 3600000,
                                    d: 86400000,
                                    day: 86400000,
                                    days: 86400000,
                                    w: 604800000,
                                    week: 604800000,
                                    weeks: 604800000,
                                };
                                let milliseconds = 0;
                                for (const match of value.matchAll(
                                    /(\d+(?:\.\d+)?)\s*(milliseconds?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w)/gi,
                                )) {
                                    milliseconds +=
                                        Number(match[1]) *
                                        units[match[2].toLowerCase()];
                                }
                                return milliseconds;
                            },
                        ],
                    ],
                };
                break;
            default:
                result = { code, functions: [] };
                break;
        }

        if (ctx && result.functions.length) {
            for (const [name, fn] of result.functions) {
                ctx.scope.addFunction(name, `(${fn.toString()})`);
            }
        }

        return result;
    }

    private static castArgument(
        arg: IArg,
        code: string,
    ): { code: string; functions: [string, Function][] } {
        if (arg.type === ArgType.Enum) {
            const { enumValues } = Transpiler.getAllowedArgumentTypes(
                arg.allow ?? arg.type,
            );
            if (arg.enum) {
                const enumTypes = Transpiler.getAllowedArgumentTypes(arg.enum);
                for (const value of enumTypes.enumValues) enumValues.add(value);
            }
            const numericValues = [...enumValues].filter(
                (value): value is number => typeof value === "number",
            );
            const enumMembers: [string, string | number][] = [];
            if (arg.enum) {
                for (const [name, value] of Object.entries(arg.enum)) {
                    if (
                        !/^\d+$/.test(name) &&
                        (typeof value === "string" || typeof value === "number")
                    ) {
                        enumMembers.push([name.toLowerCase(), value]);
                    }
                }
            }
            return numericValues.length || enumMembers.length
                ? {
                      code: `f$enum(${code}, ${JSON.stringify(enumMembers)}, [${numericValues.join(",")}])`,
                      functions: [
                          [
                              "enum",
                              (
                                  v: any,
                                  members: [string, string | number][],
                                  allowed: number[],
                              ) => {
                                  if (typeof v !== "string") return v;
                                  const member = members.find(
                                      ([name]) => name === v.toLowerCase(),
                                  );
                                  if (member) return member[1];
                                  return allowed.some((i) => String(i) === v)
                                      ? Number(v)
                                      : v;
                              },
                          ],
                      ],
                  }
                : { code, functions: [] };
        }

        return Transpiler.castToType(arg.type, code);
    }
}
