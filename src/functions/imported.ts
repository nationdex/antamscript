import { Channel, Guild } from "discord.js";
import type {
    TranspiledResult,
    TranspiledResultRunData,
} from "../core/Transpiler";

export type GlobalImportedFunction =
    (typeof GlobalImportedFunctions)[keyof typeof GlobalImportedFunctions];

export type GlobalFunctionsNames = keyof typeof GlobalImportedFunctions;

/* special functions */
export const GlobalImportedFunctions = {
    eval: async (
        code: string,
        data: TranspiledResultRunData,
        minify: boolean,
        doNotRun = false,
    ) => {
        const transpiler = data.transpiler;
        if (!transpiler) {
            throw new Error("$eval requires a Transpiler in runtime data.");
        }

        const result: TranspiledResult = await transpiler.transpile(code, {
            ignoreText: false,
            minify,
            terminator: "$ctx.content",
        });
        if (doNotRun) return result;
        const ctx = data.ctx!.clone();
        if (result.ctx.discordContainerFunctions) {
            ctx.discordContainer =
                data.ctx!.discordContainer ?? (data.ctx!.discordContainer = {});
        }
        return await result.run({ ...data, ctx });
    },
    random: (a?: number, b?: number, decimals?: boolean) => {
        decimals ??= a === undefined && b === undefined;
        if (a === undefined) a = 1;
        if (b === undefined) [a, b] = [0, a];
        if (a === b) return a;
        if (a > b) [a, b] = [b, a];
        const value = Math.random() * (b - a + (decimals ? 0 : 1)) + a;
        return decimals ? value : Math.floor(value);
    },
    pickFromArray: (arr: any[]) => arr[~~(Math.random() * arr.length)],
    isValidJSON: (json: string) => {
        try {
            JSON.parse(json);
            return true;
        } catch {
            return false;
        }
    },
    parseJSON: (str: unknown, parseNull = true) => {
        if (typeof str !== "string" || (!parseNull && str === "null"))
            return str;
        try {
            return /^-?\d+(\.\d+)?$/.test(str) ? Number(str) : JSON.parse(str);
        } catch (error) {
            return str;
        }
    },

    predicateChannelByNameOrObj: (channel: Channel, chnl: string | Channel) => {
        return !chnl
            ? false
            : (typeof chnl == "string"
                  ? chnl
                  : ("name" in chnl ? chnl.name : chnl.id) || chnl.id
              ).toLowerCase() ==
                  (
                      ("name" in channel ? channel.name : channel.id) ||
                      channel.id
                  ).toLowerCase();
    },
    predicateChannelByIDOrObj: (channel: Channel, chnl: string | Channel) => {
        return !chnl
            ? false
            : (typeof chnl == "string" ? chnl : chnl.id) == channel.id;
    },

    predicateGuildByNameOrObj: (guild: Guild, g: string | Guild) => {
        return !g
            ? false
            : (typeof g == "string" ? g : g.name).toLowerCase() ==
                  guild.name.toLowerCase();
    },
    predicateGuildByIDOrObj: (guild: Guild, g: string | Guild) => {
        return !g ? false : (typeof g == "string" ? g : g.id) == guild.id;
    },
} as const;

export function getGlobalImportedFunctions(...names: GlobalFunctionsNames[]) {
    const functions: [string, GlobalImportedFunction][] = [];
    for (const name of names) {
        if (name in GlobalImportedFunctions) {
            functions.push([name, GlobalImportedFunctions[name]]);
        }
    }
    return functions;
}

export type GetGlobalImportedFunctionType<Name extends GlobalFunctionsNames> =
    (typeof GlobalImportedFunctions)[Name];
