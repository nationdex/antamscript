/*
 * SPDX-License-Identifier: LGPL-3.0-or-later
 * Copyright © 2026 BotForge
 */

import { Parser } from "../../core/Parser";
import type { TranspiledFunction } from "../@internal/TranspiledFunction";

export type GetErrorArgs<T extends string> = T extends `${infer _L}$${infer _R}`
    ? [unknown, ...GetErrorArgs<_R>]
    : [];

export enum ErrorType {
    Custom = "$1",
    UnclosedArguments = 'Function "$1" has an unclosed argument list',
    InvalidArgType = 'Invalid argument "$1": expected $2, received $3',
    MissingArg = 'Function "$1" is missing argument "$2"',
    MissingFields = 'Function "$1" requires brackets',
    TooFewArgs = 'Function "$1" expects at least $2 argument(s), but got $3',
    TooManyArgs = 'Function "$1" expects at most $2 argument(s), but got $3',
    UnknownFunction = 'Unknown function "$1"',
    UnknownFunctionAtPosition = 'Unknown function at position $1: "$2"',
    RequiresArgumentsAtPosition = 'Function "$1" requires arguments at position $2',
    TranspileError = "$1 at $2:$3 ($4)",
}

export type FunctionReference =
    | TranspiledFunction<any>
    | {
          name?: string;
          display?: string;
          fn?: { name?: string };
          data?: { name: string };
      }
    | string
    | null;

export type ErrorPhase = "parsing" | "transpilation" | "execution";

export interface ErrorLocation {
    offset: number;
    line: number;
    column: number;
}

interface ContextualError extends Error {
    phase?: ErrorPhase;
    location?: ErrorLocation;
}

export class AntamError<T extends ErrorType = ErrorType> extends Error {
    public static readonly Regex = /\$(\d+)/g;
    public readonly errorType: T;
    public readonly fnRef: FunctionReference;
    public readonly rawArgs: unknown[];
    public phase?: ErrorPhase;
    public location?: ErrorLocation;
    public position?: number;

    public constructor(
        fn: FunctionReference,
        type: T,
        ...args: GetErrorArgs<T>
    ) {
        super(AntamError.make(fn, type, ...args));
        this.name = "AntamError";
        this.errorType = Object.entries(ErrorType).find(
            ([_, _val]) => _val === type,
        )?.[0] as T;
        this.fnRef = fn;
        this.rawArgs = args;
    }

    public static getFunctionDisplay(fn: FunctionReference): string | null {
        if (!fn) return null;
        if (typeof fn === "string") return fn;
        if (
            "display" in fn &&
            typeof fn.display === "string" &&
            fn.display.length > 0
        ) {
            return fn.display;
        }
        if ("name" in fn && typeof fn.name === "string") {
            return `${Parser.GlobalFunctionConfig.functionHead}${fn.name}`;
        }
        if ("fn" in fn && fn.fn && typeof (fn.fn as any).name === "string") {
            return `${Parser.GlobalFunctionConfig.functionHead}${(fn.fn as any).name}`;
        }
        return null;
    }

    public static make(
        fn: FunctionReference,
        type: ErrorType,
        ...args: unknown[]
    ) {
        const res = type.replace(
            this.Regex,
            (match) =>
                `**\`${this.formatArgument(args[Number(match.slice(1)) - 1])}\`**`,
        );
        const display = this.getFunctionDisplay(fn);
        return `> ${res}${display ? ` at \`${display}\`` : ""}`;
    }

    public static withContext(
        error: unknown,
        context: {
            phase: ErrorPhase;
            source?: string;
            position?: number;
        },
    ): Error {
        let contextual: Error;
        if (error instanceof AntamError) {
            contextual = error;
        } else if (
            error instanceof Error &&
            ("phase" in error || "location" in error)
        ) {
            contextual = error;
        } else if (error instanceof Error) {
            contextual = new Error(error.message, { cause: error });
            contextual.name = error.name;
            Object.setPrototypeOf(contextual, Object.getPrototypeOf(error));
        } else {
            contextual = new Error(String(error), { cause: error });
        }

        const metadata = contextual as ContextualError;
        if (!metadata.phase) {
            metadata.phase = context.phase;
            contextual.message = `${this.phaseLabel(context.phase)}: ${contextual.message}`;
        }

        const position =
            context.position ??
            (error instanceof AntamError ? error.position : undefined);
        if (
            context.source !== undefined &&
            position !== undefined &&
            !metadata.location
        ) {
            const offset = Math.max(
                0,
                Math.min(position, context.source.length),
            );
            const linesBefore = context.source.slice(0, offset).split("\n");
            const line = linesBefore.length;
            const column =
                linesBefore[linesBefore.length - 1].replace(/\r$/, "").length +
                1;
            const sourceLine = (
                context.source.split("\n")[line - 1] ?? ""
            ).replace(/\r$/, "");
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

    private static phaseLabel(phase: ErrorPhase) {
        switch (phase) {
            case "parsing":
                return "AntamScript parsing failed";
            case "transpilation":
                return "AntamScript transpilation failed";
            case "execution":
                return "AntamScript execution failed";
        }
    }

    private static formatArgument(value: unknown) {
        return String(value)
            .replaceAll("\\", "\\\\")
            .replaceAll("`", "\\`")
            .replace(/\r\n|\r|\n/g, "\\n");
    }
}
