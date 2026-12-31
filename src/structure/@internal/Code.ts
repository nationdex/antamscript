import { Parser } from "../../core/Parser";
type FunctionArgs<T> = T extends readonly unknown[] ? T : [T];

// Code is the static code-generation API.
export class Code {
    static readonly reservedNames = {
        context: "$ctx",
        client: "$client",
        command: "$command",
        discord: "$discord",
        transpiler: "$transpiler",
        data: "__data__",
    } as const;

    static escapeVariableName(name: string | number) {
        return `__$$${name.toString().replace(/[^a-zA-Z0-9_]/g, "")}$$__`;
    }

    static declare(
        name: string | number,
        value?: string | number,
        keyword: "var" | "let" | null = "let",
    ) {
        return `${keyword ? keyword + " " : ""}${Code.escapeVariableName(name)} ${value !== undefined ? "= " + value : ""};`;
    }

    static propertyAccess(
        object: string,
        ...properties: (string | number)[]
    ): string {
        return `${Code.parenthesize(object)}${properties.map((p) => `[${typeof p === "string" ? Code.stringLiteral(p) : p}]`).join("")}`;
    }

    static callExpression(callee: string, args: string[] = []): string {
        return `${Code.parenthesize(callee)}(${args.join(", ")})`;
    }

    static fn<T>(
        args: string[],
        fn: (...args: FunctionArgs<T>) => unknown | Promise<unknown>,
    ): string {
        return Code.callExpression(fn.toString(), args);
    }

    static binaryExpression(
        lhs: string,
        operator: string,
        rhs: string,
    ): string {
        return `${Code.parenthesize(lhs)} ${operator} ${Code.parenthesize(rhs)}`;
    }

    static methodCall(
        code: string,
        method: string,
        args?: { string: boolean; value: string }[],
        opts: { stringMethod?: boolean } = {},
    ) {
        const methodAccess =
            opts.stringMethod === false
                ? `${Code.parenthesize(code)}[${method}]`
                : Code.propertyAccess(code, method);
        return Code.callExpression(
            methodAccess,
            args?.map((arg) =>
                arg.string ? Code.stringLiteral(arg.value) : arg.value,
            ),
        );
    }

    static module(id: string) {
        return `mod_${id.replace(/[^a-zA-Z0-9_]/g, "_")}`;
    }

    static stringLiteral(value: string) {
        return JSON.stringify(Code.unwrapString(value));
    }

    static parenthesize(expression: string): string {
        return `(${expression})`;
    }

    static contextContent = {
        _: `${Code.reservedNames.context}["content"]` as const,
        append(s: string, plain = true) {
            return `${this._} += ${plain ? Code.stringLiteral(s) : s} ?? "";`;
        },
        appendExpr(code: string): string {
            return this.append(Code.parenthesize(code), false);
        },
        clear() {
            return `${this._} = ""`;
        },
        replace(s: [string, string], plain = [true, true]) {
            return Code.methodCall(this._, "replace", [
                { string: plain[0], value: s[0] },
                { string: plain[1], value: s[1] },
            ]);
        },
        get() {
            return this._;
        },
    };

    static joinArguments(
        argsArrayCode: string,
        sep = Parser.GlobalFunctionConfig.argSplitter,
    ) {
        return `${Code.parenthesize(argsArrayCode)}.join(${Code.stringLiteral(sep)})`;
    }

    static comparisonExpression(
        lhs: [unknown, boolean?],
        rhs: [unknown, boolean?],
        operator: string,
    ) {
        return Code.binaryExpression(
            lhs[1] ? Code.stringLiteral(String(lhs[0])) : String(lhs[0]),
            operator,
            rhs[1] ? Code.stringLiteral(String(rhs[0])) : String(rhs[0]),
        );
    }

    static randomVariable(length = 8): string {
        length = Math.max(length, 6);
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
        let name = "$";
        for (let i = 0; i < length; i++) {
            name +=
                chars[Math.floor(Math.random() * chars.length)][
                    Math.random() < 0.5 ? "toLowerCase" : "toUpperCase"
                ]();
        }
        return name;
    }

    static forLoop(
        iterations: number | string,
        body: string,
        ascending: string | boolean = true,
        index = Code.randomVariable(),
    ) {
        return `let ${index} = (${ascending} == true ? 0 : Number(${iterations}) - 1); for(; ${ascending} == true ? ${index} < Number(${iterations}) : ${index} >= 0; ${ascending} == true ? ${index}++ : ${index}--) { ${body} }`;
    }

    static while(condition: string, body: string) {
        return `while(${condition}) { ${body} }`;
    }

    static unwrapString(value: string) {
        return Code.isStringWrapped(value)
            ? (JSON.parse(value) as string)
            : value;
    }

    static isStringWrapped(value: string) {
        if (!/^"(?:\\.|[^"\\])*"$/.test(value)) return false;
        try {
            return typeof JSON.parse(value) === "string";
        } catch {
            return false;
        }
    }

    static variablePlaceholder(name: string) {
        return `__$$${name}$$__`;
    }

    static getEnvironment(...keys: string[]) {
        return this.callExpression(
            `${this.reservedNames.context}.scope.getEnvironment`,
            keys,
        );
    }
    static setEnvironment(key: string, value: string) {
        return this.callExpression(
            `${this.reservedNames.context}.scope.setEnvironment`,
            [key, value],
        );
    }

    static reserved(key: keyof (typeof Code)["reservedNames"]) {
        return this.reservedNames[key];
    }
}
