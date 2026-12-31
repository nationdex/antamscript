"use strict";
/*
 * SPDX-License-Identifier: LGPL-3.0-or-later
 * Copyright © 2026 BotForge
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntamError = exports.ErrorType = void 0;
const Parser_1 = require("../../core/Parser");
var ErrorType;
(function (ErrorType) {
    ErrorType["Custom"] = "$1";
    ErrorType["UnclosedArguments"] = "Function \"$1\" has an unclosed argument list";
    ErrorType["InvalidArgType"] = "Invalid argument \"$1\": expected $2, received $3";
    ErrorType["MissingArg"] = "Function \"$1\" is missing argument \"$2\"";
    ErrorType["MissingFields"] = "Function \"$1\" requires brackets";
    ErrorType["TooFewArgs"] = "Function \"$1\" expects at least $2 argument(s), but got $3";
    ErrorType["TooManyArgs"] = "Function \"$1\" expects at most $2 argument(s), but got $3";
    ErrorType["UnknownFunction"] = "Unknown function \"$1\"";
    ErrorType["UnknownFunctionAtPosition"] = "Unknown function at position $1: \"$2\"";
    ErrorType["RequiresArgumentsAtPosition"] = "Function \"$1\" requires arguments at position $2";
    ErrorType["TranspileError"] = "$1 at $2:$3 ($4)";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
class AntamError extends Error {
    static Regex = /\$(\d+)/g;
    errorType;
    fnRef;
    rawArgs;
    phase;
    location;
    position;
    constructor(fn, type, ...args) {
        super(AntamError.make(fn, type, ...args));
        this.name = "AntamError";
        this.errorType = Object.entries(ErrorType).find(([_, _val]) => _val === type)?.[0];
        this.fnRef = fn;
        this.rawArgs = args;
    }
    static getFunctionDisplay(fn) {
        if (!fn)
            return null;
        if (typeof fn === "string")
            return fn;
        if ("display" in fn &&
            typeof fn.display === "string" &&
            fn.display.length > 0) {
            return fn.display;
        }
        if ("name" in fn && typeof fn.name === "string") {
            return `${Parser_1.Parser.GlobalFunctionConfig.functionHead}${fn.name}`;
        }
        if ("fn" in fn && fn.fn && typeof fn.fn.name === "string") {
            return `${Parser_1.Parser.GlobalFunctionConfig.functionHead}${fn.fn.name}`;
        }
        return null;
    }
    static make(fn, type, ...args) {
        const res = type.replace(this.Regex, (match) => `**\`${this.formatArgument(args[Number(match.slice(1)) - 1])}\`**`);
        const display = this.getFunctionDisplay(fn);
        return `> ${res}${display ? ` at \`${display}\`` : ""}`;
    }
    static withContext(error, context) {
        let contextual;
        if (error instanceof AntamError) {
            contextual = error;
        }
        else if (error instanceof Error &&
            ("phase" in error || "location" in error)) {
            contextual = error;
        }
        else if (error instanceof Error) {
            contextual = new Error(error.message, { cause: error });
            contextual.name = error.name;
            Object.setPrototypeOf(contextual, Object.getPrototypeOf(error));
        }
        else {
            contextual = new Error(String(error), { cause: error });
        }
        const metadata = contextual;
        if (!metadata.phase) {
            metadata.phase = context.phase;
            contextual.message = `${this.phaseLabel(context.phase)}: ${contextual.message}`;
        }
        const position = context.position ??
            (error instanceof AntamError ? error.position : undefined);
        if (context.source !== undefined &&
            position !== undefined &&
            !metadata.location) {
            const offset = Math.max(0, Math.min(position, context.source.length));
            const linesBefore = context.source.slice(0, offset).split("\n");
            const line = linesBefore.length;
            const column = linesBefore[linesBefore.length - 1].replace(/\r$/, "").length +
                1;
            const sourceLine = (context.source.split("\n")[line - 1] ?? "").replace(/\r$/, "");
            const start = Math.max(0, column - 1 - 60);
            const end = Math.min(sourceLine.length, start + 120);
            const excerpt = `${start > 0 ? "…" : ""}${sourceLine.slice(start, end)}${end < sourceLine.length ? "…" : ""}`;
            const caret = `${" ".repeat((start > 0 ? 1 : 0) + Math.max(0, column - 1 - start))}^`;
            contextual.message += `\n  at line ${line}, column ${column}\n  ${excerpt}\n  ${caret}`;
            metadata.location = { offset, line, column };
        }
        if (contextual.stack) {
            const stackLines = contextual.stack.split("\n");
            stackLines[0] = `${contextual.name}: ${contextual.message.split("\n")[0]}`;
            contextual.stack = stackLines.join("\n");
        }
        return contextual;
    }
    static phaseLabel(phase) {
        switch (phase) {
            case "parsing":
                return "AntamScript parsing failed";
            case "transpilation":
                return "AntamScript transpilation failed";
            case "execution":
                return "AntamScript execution failed";
        }
    }
    static formatArgument(value) {
        return String(value)
            .replaceAll("\\", "\\\\")
            .replaceAll("`", "\\`")
            .replace(/\r\n|\r|\n/g, "\\n");
    }
}
exports.AntamError = AntamError;
//# sourceMappingURL=AntamError.js.map