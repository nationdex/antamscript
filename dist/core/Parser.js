"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = exports.FunctionOperator = void 0;
const AntamError_1 = require("../structure/antam/AntamError");
var FunctionOperator;
(function (FunctionOperator) {
    /** Debugs the function: $?[...] */
    FunctionOperator["Debug"] = "debug";
    /** Disables the output of the function */
    FunctionOperator["Negate"] = "negate";
    /** Disables errors for the function */
    FunctionOperator["Silent"] = "silent";
    /** Counts the items after splitting by the operator arg: $@[sep]fn[...] */
    FunctionOperator["Count"] = "count";
    /** Casts the return type of the function: $&[type]fn[...] */
    FunctionOperator["Cast"] = "cast";
})(FunctionOperator || (exports.FunctionOperator = FunctionOperator = {}));
/** Operators that take args. All others take none. */
const OPERATOR_ARGS = {
    [FunctionOperator.Debug]: false,
    [FunctionOperator.Negate]: false,
    [FunctionOperator.Silent]: false,
    [FunctionOperator.Count]: true,
    [FunctionOperator.Cast]: true,
};
class Parser {
    static GlobalFunctionConfig = {
        functionHead: "$",
        parentheses: ["[", "]"],
        escape: "\\",
        argSplitter: ";",
        operators: {
            "?": FunctionOperator.Debug,
            "!": FunctionOperator.Negate,
            "#": FunctionOperator.Silent,
            "@": FunctionOperator.Count,
            "&": FunctionOperator.Cast,
        },
        operatorOrder: [
            FunctionOperator.Debug,
            FunctionOperator.Negate,
            FunctionOperator.Silent,
            FunctionOperator.Count,
            FunctionOperator.Cast,
        ],
        ignoreUnknownFunction: false,
        ignoreMissingArgs: false,
    };
    static funcs = [];
    static trieCache = new WeakMap();
    constructor() { }
    static setFunctions(functions) {
        this.funcs = functions;
        // @ts-ignore
        this["trieCache"] = new WeakMap();
    }
    static parse(input, functions = [], config = {}) {
        const functionsList = [...this.funcs, ...functions];
        let root = this.trieCache.get(functionsList);
        if (!root) {
            root = this.buildTrie(functionsList);
            this.trieCache.set(functionsList, root);
        }
        const ctx = {
            cfg: { ...Parser.GlobalFunctionConfig, ...config },
            root,
        };
        try {
            return this.createParsedResult(this.parseNodes(input, 0, ctx, false).nodes, functionsList);
        }
        catch (error) {
            const position = error instanceof AntamError_1.AntamError
                ? (error.position ??
                    (error.errorType === "UnknownFunctionAtPosition"
                        ? Number(error.rawArgs[0])
                        : error.errorType === "RequiresArgumentsAtPosition"
                            ? Number(error.rawArgs[1])
                            : undefined))
                : undefined;
            throw AntamError_1.AntamError.withContext(error, {
                phase: "parsing",
                source: input,
                position,
            });
        }
    }
    static createParsedResult(nodes, functionsList) {
        const result = {
            ast: nodes,
            fns: new Set(),
        };
        const nodeQueue = nodes.filter((v) => v.type === "function");
        while (nodeQueue.length > 0) {
            const node = nodeQueue.shift();
            if (!node)
                break;
            result.fns.add(node.name);
            if (node.args?.length)
                nodeQueue.splice(nodeQueue.length - 1, 0, ...node.args.flat(1).filter((n) => n.type === "function"));
        }
        return result;
    }
    /** Case-fold one UTF-16 unit, never changing length. */
    static fold(c) {
        const l = c.toLowerCase();
        return l.length === 1 ? l : c;
    }
    static buildTrie(functions) {
        const root = { children: new Map() };
        for (const def of functions) {
            // Add the main name
            this.addToTrie(root, def.name, def);
            // Add all aliases
            if (def.aliases) {
                for (const alias of def.aliases) {
                    this.addToTrie(root, alias, def);
                }
            }
        }
        return root;
    }
    static addToTrie(root, name, def) {
        let node = root;
        for (let i = 0; i < name.length; i++) {
            const ch = this.fold(name[i]);
            let next = node.children.get(ch);
            if (!next) {
                next = { children: new Map() };
                node.children.set(ch, next);
            }
            node = next;
        }
        node.def ??= def;
    }
    static candidates(input, pos, root) {
        let found = null;
        let node = root;
        for (let i = pos; i < input.length; i++) {
            const next = node.children.get(this.fold(input[i]));
            if (!next)
                break;
            node = next;
            if (node.def)
                (found ??= []).push({ def: node.def, len: i - pos + 1 });
        }
        return found ? found.reverse() : [];
    }
    static parseCondition(nodes) {
        const operators = ["==", "!=", "<=", ">=", "<", ">"];
        for (let nodeIndex = 0; nodeIndex < nodes.length; nodeIndex++) {
            const node = nodes[nodeIndex];
            if (node.type !== "text")
                continue;
            for (let valueIndex = 0; valueIndex < node.value.length; valueIndex++) {
                const operator = operators.find((candidate) => node.value.startsWith(candidate, valueIndex));
                if (!operator)
                    continue;
                const rawStart = this.rawOffsetForValueIndex(node, valueIndex);
                const { escape } = this.GlobalFunctionConfig;
                if (node.raw.slice(0, rawStart).endsWith(escape))
                    continue;
                const rawEnd = this.rawOffsetForValueIndex(node, valueIndex + operator.length);
                const lhs = nodes.slice(0, nodeIndex);
                const rhs = nodes.slice(nodeIndex + 1);
                const lhsText = {
                    type: "text",
                    value: node.value.slice(0, valueIndex),
                    raw: node.raw.slice(0, rawStart),
                };
                const rhsText = {
                    type: "text",
                    value: node.value.slice(valueIndex + operator.length),
                    raw: node.raw.slice(rawEnd),
                };
                if (lhsText.value || lhsText.raw)
                    lhs.push(lhsText);
                if (rhsText.value || rhsText.raw)
                    rhs.unshift(rhsText);
                return {
                    operator,
                    lhs: this.withoutEmptyText(lhs),
                    rhs: this.withoutEmptyText(rhs),
                };
            }
        }
        return {
            operator: "unknown",
            lhs: this.withoutEmptyText(nodes),
            rhs: null,
        };
    }
    static rawOffsetForValueIndex(node, valueIndex) {
        const { escape } = this.GlobalFunctionConfig;
        let rawIndex = 0;
        let parsedIndex = 0;
        while (rawIndex < node.raw.length && parsedIndex < valueIndex) {
            if (node.raw.startsWith(escape, rawIndex))
                rawIndex += escape.length;
            rawIndex++;
            parsedIndex++;
        }
        return rawIndex;
    }
    static withoutEmptyText(nodes) {
        return nodes.filter((node) => node.type !== "text" || node.value.length > 0);
    }
    static matchFunction(input, i, ctx) {
        const { cfg } = ctx;
        const [open] = cfg.parentheses;
        let pos = i + cfg.functionHead.length;
        let lastIdx = -1;
        const states = [
            { pos, ops: [] },
        ];
        while (pos < input.length) {
            const ch = input[pos];
            const type = cfg.operators[ch];
            if (type === undefined)
                break;
            const idx = cfg.operatorOrder.indexOf(type);
            if (idx <= lastIdx)
                break;
            let args = null;
            let end = pos + ch.length;
            if (OPERATOR_ARGS[type]) {
                if (!input.startsWith(open, end))
                    break;
                const parsed = this.parseArgs(input, end + open.length, ctx);
                if (!parsed)
                    break;
                args = parsed.args;
                end = parsed.end;
            }
            const ops = [
                ...states[states.length - 1].ops,
                { raw: input.slice(pos, end), type, args },
            ];
            states.push({ pos: end, ops });
            lastIdx = idx;
            pos = end;
        }
        for (let s = states.length - 1; s >= 0; s--) {
            const m = this.matchNamed(input, i, states[s].pos, states[s].ops, ctx);
            if (m)
                return m;
        }
        return null;
    }
    static matchNamed(input, i, nameStart, operators, ctx) {
        const { cfg, root } = ctx;
        const [open] = cfg.parentheses;
        const candidates = this.candidates(input, nameStart, root);
        if (candidates.length === 0 && !cfg.ignoreUnknownFunction) {
            const guessEnd = (input, start) => {
                let i = start;
                while (i < input.length) {
                    const ch = input[i];
                    if (/[A-Za-z0-9_]/.test(ch))
                        i++;
                    else
                        break;
                }
                return i;
            };
            const rawUnknown = input.slice(i, guessEnd(input, nameStart));
            throw new AntamError_1.AntamError(rawUnknown, AntamError_1.ErrorType.UnknownFunctionAtPosition, i, rawUnknown);
        }
        for (const { def, len } of candidates) {
            const after = nameStart + len;
            const make = (args, end) => ({
                node: {
                    type: "function",
                    operators,
                    name: def.name,
                    args,
                    raw: input.slice(i, end),
                    position: i,
                },
                end,
            });
            if (def.params === undefined)
                return make(null, after);
            if (input.startsWith(open, after)) {
                const parsed = this.parseArgs(input, after + open.length, ctx);
                if (parsed)
                    return make(parsed.args, parsed.end);
                const error = new AntamError_1.AntamError(`${cfg.functionHead}${def.name}`, AntamError_1.ErrorType.UnclosedArguments, def.name);
                error.position = after;
                throw error;
            }
            if (def.params === true) {
                if (!cfg.ignoreMissingArgs) {
                    throw new AntamError_1.AntamError(`${Parser.GlobalFunctionConfig.functionHead}${def.name}`, AntamError_1.ErrorType.RequiresArgumentsAtPosition, def.name, i);
                }
                continue;
            }
            if (def.params === false)
                return make(null, after);
        }
        return null;
    }
    static parseNodes(input, start, ctx, inArg) {
        const { cfg } = ctx;
        const [open, close] = cfg.parentheses;
        const nodes = [];
        let raw = "";
        let value = "";
        let depth = 0;
        let i = start;
        const flush = () => {
            if (raw) {
                nodes.push({ type: "text", value, raw });
                raw = "";
                value = "";
            }
        };
        while (i < input.length) {
            const char = input[i];
            if (char === cfg.escape && i + 1 < input.length) {
                raw += char + input[i + 1];
                value += input[i + 1];
                i += 2;
                continue;
            }
            if (inArg) {
                if (char === open)
                    depth++;
                else if (char === close) {
                    if (depth === 0) {
                        flush();
                        return { nodes, end: i, stop: "close" };
                    }
                    depth--;
                }
                else if (char === cfg.argSplitter && depth === 0) {
                    flush();
                    return { nodes, end: i, stop: "split" };
                }
            }
            if (input.startsWith(cfg.functionHead, i)) {
                const m = this.matchFunction(input, i, ctx);
                if (m) {
                    flush();
                    nodes.push(m.node);
                    i = m.end;
                    continue;
                }
            }
            raw += char;
            value += char;
            i++;
        }
        flush();
        return { nodes, end: i, stop: "end" };
    }
    static parseArgs(input, start, ctx) {
        const args = [];
        let i = start;
        while (true) {
            const r = this.parseNodes(input, i, ctx, true);
            if (r.stop === "end")
                return null; // unclosed bracket
            args.push(r.nodes);
            if (r.stop === "close") {
                return { args, end: r.end + ctx.cfg.parentheses[1].length };
            }
            i = r.end + ctx.cfg.argSplitter.length;
        }
    }
}
exports.Parser = Parser;
//# sourceMappingURL=Parser.js.map