"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "guildName",
    description: "Returns the guild name, or an empty string in direct messages",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    args: [
        {
            name: "guild",
            description: "The guild ID",
            rest: false,
            type: structure_1.ArgType.Guild,
            allow: [structure_1.ArgType.Guild, structure_1.ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...(0, imported_1.getDiscordImportedFunctions)("findGuild"),
        "predicateGuildByIDOrObj",
    ],
    transpile(ctx, [guild]) {
        const code = this.code.fn([
            "f$findGuild",
            "f$predicateGuildByIDOrObj",
            this.code.reserved("client"),
            `${guild.code} || ${this.code.reserved("discord")}.guild`,
        ], (findGuild, predicate, client, guild) => findGuild(client, (candidate) => predicate(candidate, guild))?.name ?? null);
        return this.success(ctx, structure_1.ArgType.Snowflake, code);
    },
});
//# sourceMappingURL=guildName.js.map