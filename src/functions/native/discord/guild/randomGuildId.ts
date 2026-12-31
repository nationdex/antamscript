import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "randomGuildId",
    description: "Returns a random guild ID from the client's guild cache",
    type: FunctionType.Getter,
    output: ArgType.Snowflake,
    transpile(ctx) {
        return this.success(
            ctx,
            ArgType.Snowflake,
            `${this.code.reserved("client")}.guilds.cache.random()?.id ?? null`,
        );
    },
});
