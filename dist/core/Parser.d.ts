export interface ISimplifiedFunctionDefination {
    name: string;
    aliases?: string[];
    /**
     * undefined -> strictly no args   ($ping; `$ping[x]` = function + text "[x]")
     * true      -> args required      ($foo[a;b]; bare `$foo` is plain text)
     * false     -> args optional      ($foo or $foo[a])
     */
    params?: boolean;
}
export declare enum FunctionOperator {
    /** Debugs the function: $?[...] */
    Debug = "debug",
    /** Disables the output of the function */
    Negate = "negate",
    /** Disables errors for the function */
    Silent = "silent",
    /** Counts the items after splitting by the operator arg: $@[sep]fn[...] */
    Count = "count",
    /** Casts the return type of the function: $&[type]fn[...] */
    Cast = "cast"
}
export interface IGlobalFunctionConfig {
    functionHead: string;
    parentheses: [string, string];
    escape: string;
    argSplitter: string;
    /** Single-character operator -> operator type */
    operators: Record<string, FunctionOperator>;
    /** Operators must appear in this order, each at most once */
    operatorOrder: FunctionOperator[];
    /** If true, unknown functions are treated as text; if false, throws an error */
    ignoreUnknownFunction: boolean;
    /** If true, missing required args are treated as text; if false, throws an error */
    ignoreMissingArgs: boolean;
}
interface FunctionOperatorNode {
    raw: string;
    type: FunctionOperator;
    args: Node[][] | null;
}
export interface FunctionNode {
    type: "function";
    operators: FunctionOperatorNode[];
    name: string;
    args: Node[][] | null;
    raw: string;
    position?: number;
}
export interface TextNode {
    type: "text";
    value: string;
    raw: string;
}
export type Node = TextNode | FunctionNode;
export interface ParsedCondition {
    operator: "unknown" | "==" | "!=" | "<" | "<=" | ">" | ">=";
    lhs: Node[];
    rhs: Node[] | null;
}
export interface ParsedResult {
    ast: Node[];
    fns: Set<string>;
}
export declare class Parser {
    static GlobalFunctionConfig: IGlobalFunctionConfig;
    private static funcs;
    private static readonly trieCache;
    private constructor();
    private static setFunctions;
    static parse(input: string, functions?: ISimplifiedFunctionDefination[], config?: Partial<IGlobalFunctionConfig>): ParsedResult;
    private static createParsedResult;
    /** Case-fold one UTF-16 unit, never changing length. */
    private static fold;
    private static buildTrie;
    private static addToTrie;
    private static candidates;
    static parseCondition(nodes: Node[]): ParsedCondition;
    private static rawOffsetForValueIndex;
    private static withoutEmptyText;
    private static matchFunction;
    private static matchNamed;
    private static parseNodes;
    private static parseArgs;
}
export {};
//# sourceMappingURL=Parser.d.ts.map