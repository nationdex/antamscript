import { ArgType, Context } from "../structure";
import type { AntamClient } from "./AntamClient";
import type { BaseCommand } from "../structure/base/BaseCommand";
import { type IGlobalFunctionConfig, type ParsedResult } from "./Parser";
import { PartialDiscordContext } from "../discordjs/typings";
export declare enum TextBehavior {
    Top = 0,
    Literal = 1,
    Ignore = 2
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
export declare class Transpiler {
    private static readonly DataKeys;
    private constructor();
    static transpile(code: string, options?: ITranspilerOptions): Promise<TranspiledResult>;
    private static transpileInternal;
    private static execute;
    /** Compiles one argument (a list of text/function nodes) into a JS expression. */
    private static transpileNodes;
    private static transpileFunction;
    private static conditionLiteralCode;
    private static getAllowedArgumentTypes;
    private static validateArgument;
    static castToType(type: ArgType, code: string, ctx?: Context): {
        code: string;
        functions: [string, Function][];
    };
    private static castArgument;
}
//# sourceMappingURL=Transpiler.d.ts.map