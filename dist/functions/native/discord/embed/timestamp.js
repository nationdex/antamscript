"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "timestamp",
    description: "Sets the embed timestamp, or the current time when omitted",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "date",
            description: "A date or epoch milliseconds",
            type: structure_1.ArgType.Date,
            rest: false,
            save: false,
        },
        {
            name: "index",
            description: "The zero-based index of the embed",
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [date, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", date.code, index.code], (embedFn, date, index) => {
            const timestamp = date === undefined || date === null || date === ""
                ? new Date()
                : date instanceof Date
                    ? date
                    : new Date(date);
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setTimestamp(timestamp);
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=timestamp.js.map