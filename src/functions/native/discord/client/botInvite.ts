import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "botInvite",
    description:
        "Returns an invite URL for the bot with bot and application command scopes",
    type: FunctionType.Getter,
    output: ArgType.URL,
    transpile(ctx) {
        return this.success(
            ctx,
            ArgType.URL,
            `new URL(${this.code.reserved("client")}.generateInvite({ scopes: ["bot", "applications.commands"] }))`,
        );
    },
});
