"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "executionTime",
    description: "Returns elapsed time in milliseconds since the context started",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, this.code.binaryExpression("performance.now()", "-", `startTime`));
    },
});
//# sourceMappingURL=executionTime.js.map