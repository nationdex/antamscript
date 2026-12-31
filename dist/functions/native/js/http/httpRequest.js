"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "httpRequest",
    description: "Sends an HTTP request and stores its response body in the environment",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "method",
            description: "HTTP method: GET, HEAD, POST, PUT, PATCH, DELETE, or OPTIONS",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "URL",
            description: "The HTTP or HTTPS URL",
            type: structure_1.ArgType.URL,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "body",
            description: "Optional JSON request body",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: false,
            rest: false,
            save: false,
        },
        {
            name: "variable",
            description: "Environment key for the response body; defaults to http",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    async transpile(ctx, [method, url, body, variable]) {
        const code = this.code.fn([
            this.code.reserved("context"),
            method.code,
            url.code,
            body.code,
            variable.code,
        ], async (context, method, url, body, variable) => {
            const requestUrl = url;
            if (requestUrl.protocol !== "http:" &&
                requestUrl.protocol !== "https:") {
                throw new TypeError("HTTP requests only support http and https URLs.");
            }
            const verb = method.toUpperCase();
            if (![
                "DELETE",
                "GET",
                "HEAD",
                "OPTIONS",
                "PATCH",
                "POST",
                "PUT",
            ].includes(verb)) {
                throw new TypeError(`Unsupported HTTP method "${method}".`);
            }
            const requestBody = body === undefined || body === ""
                ? undefined
                : typeof body === "string"
                    ? JSON.parse(body)
                    : body;
            const response = await fetch(requestUrl, {
                method: verb,
                ...(requestBody === undefined
                    ? {}
                    : {
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify(requestBody),
                    }),
            });
            const text = await response.text();
            let result = text;
            if (text !== "") {
                try {
                    result = JSON.parse(text);
                }
                catch (error) {
                    if (!(error instanceof SyntaxError))
                        throw error;
                }
            }
            const variableName = variable?.trim() || "http";
            context.scope.setEnvironment(variableName, result);
            return response.status;
        });
        return this.success(ctx, structure_1.ArgType.Number, `await ${code}`);
    },
});
//# sourceMappingURL=httpRequest.js.map