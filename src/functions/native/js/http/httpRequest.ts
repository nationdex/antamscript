import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "httpRequest",
    description:
        "Sends an HTTP request and stores its response body in the environment",
    type: FunctionType.Getter,
    output: ArgType.Number,
    brackets: true,
    args: [
        {
            name: "method",
            description:
                "HTTP method: GET, HEAD, POST, PUT, PATCH, DELETE, or OPTIONS",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "URL",
            description: "The HTTP or HTTPS URL",
            type: ArgType.URL,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "body",
            description: "Optional JSON request body",
            type: ArgType.Unknown,
            allow: AllowedArgTypePreset.Any,
            required: false,
            rest: false,
            save: false,
        },
        {
            name: "variable",
            description:
                "Environment key for the response body; defaults to http",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    async transpile(ctx, [method, url, body, variable]) {
        const code = this.code.fn<
            [
                import("../../../../structure").Context,
                string,
                URL,
                unknown,
                string | null | undefined,
            ]
        >(
            [
                this.code.reserved("context"),
                method.code,
                url.code,
                body.code,
                variable.code,
            ],
            async (context, method, url, body, variable) => {
                const requestUrl = url;
                if (
                    requestUrl.protocol !== "http:" &&
                    requestUrl.protocol !== "https:"
                ) {
                    throw new TypeError(
                        "HTTP requests only support http and https URLs.",
                    );
                }

                const verb = method.toUpperCase();
                if (
                    ![
                        "DELETE",
                        "GET",
                        "HEAD",
                        "OPTIONS",
                        "PATCH",
                        "POST",
                        "PUT",
                    ].includes(verb)
                ) {
                    throw new TypeError(`Unsupported HTTP method "${method}".`);
                }

                const requestBody =
                    body === undefined || body === ""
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
                let result: unknown = text;
                if (text !== "") {
                    try {
                        result = JSON.parse(text);
                    } catch (error) {
                        if (!(error instanceof SyntaxError)) throw error;
                    }
                }

                const variableName = variable?.trim() || "http";
                context.scope.setEnvironment(variableName, result);
                return response.status;
            },
        );
        return this.success(ctx, ArgType.Number, `await ${code}`);
    },
});
