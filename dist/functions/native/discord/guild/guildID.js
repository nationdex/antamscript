"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "guildID",
    description: "Returns the guild ID, or an empty string in direct messages",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The guild name to get id",
            rest: false,
            type: structure_1.ArgType.Guild,
            allow: [structure_1.ArgType.Guild, structure_1.ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...(0, imported_1.getDiscordImportedFunctions)("findGuild"),
        "predicateGuildByNameOrObj",
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn([
            "f$findGuild",
            "f$predicateGuildByNameOrObj",
            this.code.reserved("client"),
            `${name.code} || ${this.code.reserved("discord")}.guild`,
        ], (findGuild, predicate, client, guild) => findGuild(client, (candidate) => predicate(candidate, guild))?.id ?? null);
        return this.success(ctx, structure_1.ArgType.Snowflake, code);
    },
});
//# sourceMappingURL=guildID.js.map