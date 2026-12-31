"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalImportedFunctions = void 0;
exports.getGlobalImportedFunctions = getGlobalImportedFunctions;
/* special functions */
exports.GlobalImportedFunctions = {
    eval: async (code, data, minify, doNotRun = false) => {
        const transpiler = data.transpiler;
        if (!transpiler) {
            throw new Error("$eval requires a Transpiler in runtime data.");
        }
        const result = await transpiler.transpile(code, {
            ignoreText: false,
            minify,
            terminator: "$ctx.content",
        });
        if (doNotRun)
            return result;
        const ctx = data.ctx.clone();
        if (result.ctx.discordContainerFunctions) {
            ctx.discordContainer =
                data.ctx.discordContainer ?? (data.ctx.discordContainer = {});
        }
        return await result.run({ ...data, ctx });
    },
    random: (a, b, decimals) => {
        decimals ??= a === undefined && b === undefined;
        if (a === undefined)
            a = 1;
        if (b === undefined)
            [a, b] = [0, a];
        if (a === b)
            return a;
        if (a > b)
            [a, b] = [b, a];
        const value = Math.random() * (b - a + (decimals ? 0 : 1)) + a;
        return decimals ? value : Math.floor(value);
    },
    pickFromArray: (arr) => arr[~~(Math.random() * arr.length)],
    isValidJSON: (json) => {
        try {
            JSON.parse(json);
            return true;
        }
        catch {
            return false;
        }
    },
    parseJSON: (str, parseNull = true) => {
        if (typeof str !== "string" || (!parseNull && str === "null"))
            return str;
        try {
            return /^-?\d+(\.\d+)?$/.test(str) ? Number(str) : JSON.parse(str);
        }
        catch (error) {
            return str;
        }
    },
    predicateChannelByNameOrObj: (channel, chnl) => {
        return !chnl
            ? false
            : (typeof chnl == "string"
                ? chnl
                : ("name" in chnl ? chnl.name : chnl.id) || chnl.id).toLowerCase() ==
                (("name" in channel ? channel.name : channel.id) ||
                    channel.id).toLowerCase();
    },
    predicateChannelByIDOrObj: (channel, chnl) => {
        return !chnl
            ? false
            : (typeof chnl == "string" ? chnl : chnl.id) == channel.id;
    },
    predicateGuildByNameOrObj: (guild, g) => {
        return !g
            ? false
            : (typeof g == "string" ? g : g.name).toLowerCase() ==
                guild.name.toLowerCase();
    },
    predicateGuildByIDOrObj: (guild, g) => {
        return !g ? false : (typeof g == "string" ? g : g.id) == guild.id;
    },
};
function getGlobalImportedFunctions(...names) {
    const functions = [];
    for (const name of names) {
        if (name in exports.GlobalImportedFunctions) {
            functions.push([name, exports.GlobalImportedFunctions[name]]);
        }
    }
    return functions;
}
//# sourceMappingURL=imported.js.map