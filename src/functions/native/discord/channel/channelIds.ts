import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "channelIDs",
    description: "Returns all channel IDs in the client's channel cache",
    type: FunctionType.Getter,
    output: ArgType.Json,
    transpile(ctx) {
        return this.successJSON(
            ctx,
            {
                json: `Array.from(${this.code.reserved("client")}.channels.cache.keys())`,
            },
            ArgType.Json,
        );
    },
});
