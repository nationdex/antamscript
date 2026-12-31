type FunctionArgs<T> = T extends readonly unknown[] ? T : [T];
export declare class Code {
    static readonly reservedNames: {
        readonly context: "$ctx";
        readonly client: "$client";
        readonly command: "$command";
        readonly discord: "$discord";
        readonly transpiler: "$transpiler";
        readonly data: "__data__";
    };
    static escapeVariableName(name: string | number): string;
    static declare(name: string | number, value?: string | number, keyword?: "var" | "let" | null): string;
    static propertyAccess(object: string, ...properties: (string | number)[]): string;
    static callExpression(callee: string, args?: string[]): string;
    static fn<T>(args: string[], fn: (...args: FunctionArgs<T>) => unknown | Promise<unknown>): string;
    static binaryExpression(lhs: string, operator: string, rhs: string): string;
    static methodCall(code: string, method: string, args?: {
        string: boolean;
        value: string;
    }[], opts?: {
        stringMethod?: boolean;
    }): string;
    static module(id: string): string;
    static stringLiteral(value: string): string;
    static parenthesize(expression: string): string;
    static contextContent: {
        _: "$ctx[\"content\"]";
        append(s: string, plain?: boolean): string;
        appendExpr(code: string): string;
        clear(): string;
        replace(s: [string, string], plain?: boolean[]): string;
        get(): "$ctx[\"content\"]";
    };
    static joinArguments(argsArrayCode: string, sep?: string): string;
    static comparisonExpression(lhs: [unknown, boolean?], rhs: [unknown, boolean?], operator: string): string;
    static randomVariable(length?: number): string;
    static forLoop(iterations: number | string, body: string, ascending?: string | boolean, index?: string): string;
    static while(condition: string, body: string): string;
    static unwrapString(value: string): string;
    static isStringWrapped(value: string): boolean;
    static variablePlaceholder(name: string): string;
    static getEnvironment(...keys: string[]): string;
    static setEnvironment(key: string, value: string): string;
    static reserved(key: keyof (typeof Code)["reservedNames"]): "$ctx" | "$client" | "$command" | "$discord" | "$transpiler" | "__data__";
}
export {};
//# sourceMappingURL=Code.d.ts.map