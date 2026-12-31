import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "randomUserId",
    description: "Returns a random user ID from the client's user cache",
    type: FunctionType.Getter,
    output: ArgType.Snowflake,
    transpile(ctx) {
        return this.success(
            ctx,
            ArgType.Snowflake,
            `${this.code.reserved("client")}.users.cache.random()?.id ?? null`,
        );
    },
});
