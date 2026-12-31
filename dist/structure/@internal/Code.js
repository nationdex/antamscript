"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Code = void 0;
const Parser_1 = require("../../core/Parser");
// Code is the static code-generation API.
class Code {
    static reservedNames = {
        context: "$ctx",
        client: "$client",
        command: "$command",
        discord: "$discord",
        transpiler: "$transpiler",
        data: "__data__",
    };
    static escapeVariableName(name) {
        return `__$$${name.toString().replace(/[^a-zA-Z0-9_]/g, "")}$$__`;
    }
    static declare(name, value, keyword = "let") {
        return `${keyword ? keyword + " " : ""}${Code.escapeVariableName(name)} ${value !== undefined ? "= " + value : ""};`;
    }
    static propertyAccess(object, ...properties) {
        return `${Code.parenthesize(object)}${properties.map((p) => `[${typeof p === "string" ? Code.stringLiteral(p) : p}]`).join("")}`;
    }
    static callExpression(callee, args = []) {
        return `${Code.parenthesize(callee)}(${args.join(", ")})`;
    }
    static fn(args, fn) {
        return Code.callExpression(fn.toString(), args);
    }
    static binaryExpression(lhs, operator, rhs) {
        return `${Code.parenthesize(lhs)} ${operator} ${Code.parenthesize(rhs)}`;
    }
    static methodCall(code, method, args, opts = {}) {
        const methodAccess = opts.stringMethod === false
            ? `${Code.parenthesize(code)}[${method}]`
            : Code.propertyAccess(code, method);
        return Code.callExpression(methodAccess, args?.map((arg) => arg.string ? Code.stringLiteral(arg.value) : arg.value));
    }
    static module(id) {
        return `mod_${id.replace(/[^a-zA-Z0-9_]/g, "_")}`;
    }
    static stringLiteral(value) {
        return JSON.stringify(Code.unwrapString(value));
    }
    static parenthesize(expression) {
        return `(${expression})`;
    }
    static contextContent = {
        _: `${Code.reservedNames.context}["content"]`,
        append(s, plain = true) {
            return `${this._} += ${plain ? Code.stringLiteral(s) : s} ?? "";`;
        },
        appendExpr(code) {
            return this.append(Code.parenthesize(code), false);
        },
        clear() {
            return `${this._} = ""`;
        },
        replace(s, plain = [true, true]) {
            return Code.methodCall(this._, "replace", [
                { string: plain[0], value: s[0] },
                { string: plain[1], value: s[1] },
            ]);
        },
        get() {
            return this._;
        },
    };
    static joinArguments(argsArrayCode, sep = Parser_1.Parser.GlobalFunctionConfig.argSplitter) {
        return `${Code.parenthesize(argsArrayCode)}.join(${Code.stringLiteral(sep)})`;
    }
    static comparisonExpression(lhs, rhs, operator) {
        return Code.binaryExpression(lhs[1] ? Code.stringLiteral(String(lhs[0])) : String(lhs[0]), operator, rhs[1] ? Code.stringLiteral(String(rhs[0])) : String(rhs[0]));
    }
    static randomVariable(length = 8) {
        length = Math.max(length, 6);
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
        let name = "$";
        for (let i = 0; i < length; i++) {
            name +=
                chars[Math.floor(Math.random() * chars.length)][Math.random() < 0.5 ? "toLowerCase" : "toUpperCase"]();
        }
        return name;
    }
    static forLoop(iterations, body, ascending = true, index = Code.randomVariable()) {
        return `let ${index} = (${ascending} == true ? 0 : Number(${iterations}) - 1); for(; ${ascending} == true ? ${index} < Number(${iterations}) : ${index} >= 0; ${ascending} == true ? ${index}++ : ${index}--) { ${body} }`;
    }
    static while(condition, body) {
        return `while(${condition}) { ${body} }`;
    }
    static unwrapString(value) {
        return Code.isStringWrapped(value)
            ? JSON.parse(value)
            : value;
    }
    static isStringWrapped(value) {
        if (!/^"(?:\\.|[^"\\])*"$/.test(value))
            return false;
        try {
            return typeof JSON.parse(value) === "string";
        }
        catch {
            return false;
        }
    }
    static variablePlaceholder(name) {
        return `__$$${name}$$__`;
    }
    static getEnvironment(...keys) {
        return this.callExpression(`${this.reservedNames.context}.scope.getEnvironment`, keys);
    }
    static setEnvironment(key, value) {
        return this.callExpression(`${this.reservedNames.context}.scope.setEnvironment`, [key, value]);
    }
    static reserved(key) {
        return this.reservedNames[key];
    }
}
exports.Code = Code;
//# sourceMappingURL=Code.js.map