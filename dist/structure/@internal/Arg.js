"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllowedArgTypePreset = exports.ArgType = void 0;
exports.getArgName = getArgName;
const crypto_1 = require("crypto");
var ArgType;
(function (ArgType) {
    ArgType[ArgType["Unknown"] = 0] = "Unknown";
    ArgType[ArgType["String"] = 1] = "String";
    ArgType[ArgType["Number"] = 2] = "Number";
    ArgType[ArgType["Boolean"] = 3] = "Boolean";
    ArgType[ArgType["Json"] = 4] = "Json";
    ArgType[ArgType["Enum"] = 5] = "Enum";
    ArgType[ArgType["User"] = 6] = "User";
    ArgType[ArgType["Channel"] = 7] = "Channel";
    ArgType[ArgType["Guild"] = 8] = "Guild";
    ArgType[ArgType["Snowflake"] = 9] = "Snowflake";
    ArgType[ArgType["Message"] = 10] = "Message";
    ArgType[ArgType["URL"] = 11] = "URL";
    ArgType[ArgType["Date"] = 12] = "Date";
    ArgType[ArgType["Color"] = 13] = "Color";
    ArgType[ArgType["Time"] = 14] = "Time";
})(ArgType || (exports.ArgType = ArgType = {}));
exports.AllowedArgTypePreset = {
    String: [
        ArgType.String,
        ArgType.Enum,
        ArgType.Boolean,
        ArgType.Number,
        ArgType.Snowflake,
        ArgType.URL,
        ArgType.Date,
    ],
    Any: Object.values(ArgType).filter((x) => typeof x == "number"),
    Boolean: [ArgType.Boolean, ArgType.Number, ArgType.String],
    Snowflake: [
        ArgType.Channel,
        ArgType.Guild,
        ArgType.Message,
        ArgType.Snowflake,
        ArgType.User,
        ArgType.String,
    ],
    Number: [ArgType.Number, ArgType.String],
};
function getArgName(arg) {
    return `$a${(0, crypto_1.randomUUID)().replaceAll("-", "_")}$_${arg.rest ? "rest" : "unrest"}$_$${arg.required ? "nullnt" : "nullable"}$${arg.name.replace(/[^a-zA-Z0-9$_]/g, "_")}`;
}
//# sourceMappingURL=Arg.js.map